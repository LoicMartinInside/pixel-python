"""Moteur d'exécution : lance le programme de l'enfant, explique les erreurs, vérifie les missions."""
import ast
import builtins
import difflib
import io
import json
import keyword
import os
import random
import re
import shutil
import sys
import time
import traceback

import pixel
import turtle

FICHIER = "mission.py"
MAX_TEXTE = 60_000
ESPACE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "espace")  # les fichiers de l'enfant
MAX_FICHIERS = 200_000
_input_original = builtins.input


SANS_FIN = "Ton programme ne s'arrête jamais. Regarde ta boucle."


class TropDeTexte(BaseException):
    """BaseException : un `except Exception` de l'enfant ne doit pas l'avaler."""


class PlusDeReponse(BaseException):
    pass


class Rate(Exception):
    """Une vérification de mission a échoué ; le message est destiné à l'enfant."""


class _Sortie(io.TextIOBase):
    def __init__(self, envoyer=None):
        self.morceaux, self.total, self.envoyer = [], 0, envoyer

    def writable(self):
        return True

    def write(self, texte):
        self.total += len(texte)
        if self.total > MAX_TEXTE:
            raise TropDeTexte()
        self.morceaux.append(texte)
        if self.envoyer:
            self.envoyer(texte)
        return len(texte)

    def texte(self):
        return "".join(self.morceaux)


# ───────────────────────── Fichiers de l'enfant ─────────────────────────

def _poser_fichiers(fichiers):
    """Remet l'espace à neuf avec seulement `fichiers` ({nom: texte})."""
    os.chdir(os.path.dirname(ESPACE))
    shutil.rmtree(ESPACE, ignore_errors=True)
    os.mkdir(ESPACE)
    for nom, texte in fichiers.items():
        with open(os.path.join(ESPACE, os.path.basename(nom)), "w", encoding="utf-8") as f:
            f.write(texte)
    os.chdir(ESPACE)


def _relever_fichiers():
    trouves = {}
    for nom in sorted(os.listdir(ESPACE)):
        try:
            with open(os.path.join(ESPACE, nom), encoding="utf-8") as f:
                trouves[nom] = f.read(MAX_FICHIERS + 1)
        except (OSError, UnicodeDecodeError):
            pass  # dossier ou fichier qui n'est pas du texte
    return trouves


# ───────────────────────── Erreurs expliquées ─────────────────────────

def _ligne(exc):
    if isinstance(exc, SyntaxError):
        return exc.lineno
    n = None
    for cadre, no in traceback.walk_tb(exc.__traceback__):
        if cadre.f_code.co_filename == FICHIER:
            n = no
    return n


def _proche(nom, espace):
    connus = [n for n in list(espace) + dir(builtins) + keyword.kwlist if not n.startswith("_")]
    minuscule = {n.lower(): n for n in reversed(connus)}
    if nom.lower() in minuscule:
        return minuscule[nom.lower()]
    trouve = difflib.get_close_matches(nom, connus, 1, 0.7)
    return trouve[0] if trouve else None


def _cadres(exc):
    """Les endroits du programme de l'enfant traversés par l'erreur : (variables, ligne), du dehors vers le dedans."""
    return [(c.f_locals, no) for c, no in traceback.walk_tb(exc.__traceback__) if c.f_code.co_filename == FICHIER]


def _dedans(noeud, sauf=(ast.FunctionDef, ast.Lambda)):
    """Parcourt un bloc sans entrer dans les fonctions qu'il définit."""
    for n in ast.iter_child_nodes(noeud):
        yield n
        if not isinstance(n, sauf):
            yield from _dedans(n, sauf)


def _boucle_sans_fin(exc, code):
    """Cherche la boucle while responsable. Renvoie (ligne, explication)."""
    arbre = ast.parse(code)
    whiles = [n for n in ast.walk(arbre) if isinstance(n, ast.While)]
    ouvertes = [(b, locaux) for locaux, no in reversed(_cadres(exc))
                for b in sorted(whiles, key=lambda b: -b.lineno) if b.lineno <= no <= b.end_lineno]
    pause = " Si c'est un jeu, ajoute pause(0.03) dans la boucle." if re.search(r"\bpixel\b", code) else ""
    partage = any(isinstance(n, ast.Global) for n in ast.walk(arbre))
    for b, _ in ouvertes:
        noms = list(dict.fromkeys(n.id for n in ast.walk(b.test) if isinstance(n, ast.Name) and not hasattr(builtins, n.id)))
        corps = [n for i in b.body for n in (i, *_dedans(i))]
        if not noms and isinstance(b.test, ast.Constant):
            if not any(isinstance(n, (ast.Break, ast.Return)) for n in corps):
                return b.lineno, "Cette boucle ne s'arrête jamais : rien ne lui dit de finir. Ajoute un break, ou une condition après while." + pause
        elif noms and not partage and not any(isinstance(n, ast.Call) for n in ast.walk(b.test)):
            # Une variable change si on la range, si on modifie son contenu, ou si on la confie à une fonction.
            changes = {n.id for n in corps if isinstance(n, ast.Name) and not isinstance(n.ctx, ast.Load)}
            for n in corps:
                if isinstance(n, (ast.Attribute, ast.Subscript, ast.Call)):
                    changes |= {m.id for m in ast.walk(n) if isinstance(m, ast.Name)}
            if not changes & set(noms):
                qui = " et ".join(f"« {n} »" for n in noms)
                return b.lineno, f"Cette boucle ne s'arrête jamais : {qui} ne change{'nt' if len(noms) > 1 else ''} pas dans la boucle, alors la condition reste toujours vraie."
    if ouvertes:
        b, locaux = ouvertes[0]
        valeurs = [f"{n.id} vaut {locaux[n.id]!r}" for n in ast.walk(b.test)
                   if isinstance(n, ast.Name) and isinstance(locaux.get(n.id), (int, float, str)) and len(repr(locaux[n.id])) < 30]
        texte = "Cette boucle tourne depuis trop longtemps. "
        texte += f"En ce moment, {' et '.join(dict.fromkeys(valeurs))}. Est-ce que la condition peut devenir fausse ?" if valeurs else "Vérifie qu'elle peut vraiment s'arrêter."
        return b.lineno, texte + pause
    return _ligne(exc), "Ton programme travaille depuis trop longtemps, alors je l'ai arrêté. Est-ce qu'il répète trop de choses ?" + pause


_SANS_RESULTAT = {"append", "sort", "remove", "insert", "reverse", "clear", "extend", "update"}


def _origine_none(exc, code):
    """Explique d'où vient un None : le « rien » de Python."""
    arbre = ast.parse(code)
    fonctions = {n.name: n for n in ast.walk(arbre) if isinstance(n, ast.FunctionDef)}
    rien = "None veut dire « rien ». "
    cadres = _cadres(exc)
    if not cadres:
        return rien + "Il y a une valeur vide là où il en faudrait une."
    locaux, ligne = cadres[-1]

    def raison(valeur, nom=None):
        if not isinstance(valeur, ast.Call):
            return None
        f = valeur.func
        if isinstance(f, ast.Attribute) and f.attr in _SANS_RESULTAT:
            quoi = f"« .{f.attr}() » fait son travail mais ne donne aucun résultat."
            return quoi + (f" Écris-le tout seul sur sa ligne, sans « {nom} = » devant." if nom else " Écris-le tout seul sur sa ligne.")
        if isinstance(f, ast.Name) and f.id == "print":
            return "print affiche, mais ne donne aucun résultat à ranger."
        if isinstance(f, ast.Name) and f.id in fonctions:
            retours = [n for n in _dedans(fonctions[f.id]) if isinstance(n, ast.Return) and n.value is not None]
            if not retours:
                return f"La fonction « {f.id} » ne renvoie rien : il lui manque un return."
            return f"La fonction « {f.id} » n'est pas passée par un return cette fois-ci. Vérifie tous les cas."
        return None

    # Le morceau exact qui a échoué, pour ne pas accuser le print qui l'entoure.
    tb = exc.__traceback__
    while tb:
        if tb.tb_frame.f_code.co_filename == FICHIER:
            l1, l2, c1, c2 = list(tb.tb_frame.f_code.co_positions())[tb.tb_lasti // 2]
        tb = tb.tb_next
    ici = [n for n in ast.walk(arbre) if isinstance(n, ast.expr)
           and (l1, c1) <= (n.lineno, n.col_offset) and (n.end_lineno, n.end_col_offset) <= (l2, c2)]
    for n in ici:
        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load) and n.id in locaux and locaux[n.id] is None:
            debut = rien + f"Ici, la variable « {n.id} » ne contient rien. "
            rangements = [a for a in ast.walk(arbre) if isinstance(a, ast.Assign) and a.lineno <= ligne
                          and any(isinstance(c, ast.Name) and c.id == n.id for c in a.targets)]
            for a in sorted(rangements, key=lambda a: -a.lineno):
                r = raison(a.value, n.id)
                if r:
                    return debut + f"Regarde la ligne {a.lineno}. " + r
            return debut + "Range une vraie valeur dedans avant de t'en servir."
    for n in ici:
        r = raison(n)
        if r:
            return rien + r
    return rien + "Il y a une valeur vide là où il en faudrait une."


def _syntaxe(exc, code):
    m = exc.msg or ""
    lignes = code.splitlines()
    ligne = lignes[exc.lineno - 1].strip() if exc.lineno and exc.lineno <= len(lignes) else ""
    if isinstance(exc, IndentationError):
        if "expected an indented block" in m:
            return "Après les deux-points « : », la ligne suivante doit être décalée vers la droite. Appuie sur la touche Tab au début de la ligne."
        if "unexpected indent" in m:
            return "Cette ligne est décalée vers la droite sans raison. Enlève les espaces au début."
        return "Les décalages au début des lignes ne sont pas bien alignés. Les lignes d'un même bloc doivent commencer au même endroit."
    if "unterminated string" in m or "unterminated f-string" in m:
        return "Il manque un guillemet \" pour fermer ton texte."
    if "was never closed" in m:
        return f"Tu as ouvert {m.split(chr(39))[1]} mais tu ne l'as jamais refermé."
    if m.startswith("unmatched"):
        return f"Il y a un {m.split(chr(39))[1]} en trop : rien n'a été ouvert avant."
    if "expected ':'" in m:
        return "Il manque les deux-points « : » à la fin de la ligne."
    if "Maybe you meant '=='" in m or "cannot assign to" in m:
        return "Pour comparer deux choses, il faut deux signes égal : ==. Un seul = sert à ranger une valeur dans une variable."
    if "Missing parentheses" in m:
        return "Il manque les parenthèses. Par exemple : print(\"Bonjour\")"
    if "invalid character" in m:
        return "Il y a un caractère que Python ne connaît pas. Vérifie tes guillemets : il faut utiliser \"."
    if "forgot a comma" in m:
        return "Il manque sûrement une virgule entre deux choses, ou un guillemet."
    if re.match(r"(if|elif|else|for|while|def)\b", ligne) and not ligne.endswith(":"):
        return "Il manque peut-être les deux-points « : » à la fin de la ligne."
    return "Python ne comprend pas comment cette ligne est écrite. Regarde bien les guillemets, les parenthèses et les deux-points."


def expliquer(exc, code, espace):
    """Transforme une exception Python en explication simple, avec le message d'origine."""
    m = str(exc)
    ligne = _ligne(exc)
    if isinstance(exc, SyntaxError):
        texte, m = _syntaxe(exc, code), exc.msg
    elif isinstance(exc, KeyboardInterrupt):
        ligne, texte = _boucle_sans_fin(exc, code)
    elif isinstance(exc, MemoryError) or (isinstance(exc, OverflowError) and ("too large to" in m or "too long" in m)):
        texte = "La mémoire est pleine ! Un texte ou une liste grandit sans jamais s'arrêter."
    elif (isinstance(exc, AttributeError) and getattr(exc, "obj", 0) is None) or (isinstance(exc, TypeError) and "NoneType" in m):
        texte = _origine_none(exc, code)
    elif isinstance(exc, TropDeTexte):
        texte = "Ton programme écrit beaucoup trop de lignes ! Il y a sûrement une boucle qui ne s'arrête jamais."
    elif isinstance(exc, PlusDeReponse):
        texte = "Ton programme pose plus de questions que prévu avec input()."
    elif isinstance(exc, NameError):
        nom = getattr(exc, "name", None) or (m.split("'")[1] if "'" in m else "?")
        proche = _proche(nom, espace)
        texte = f"Python ne connaît pas « {nom} ». "
        if proche and proche != nom:
            texte += f"Voulais-tu écrire « {proche} » ?"
        else:
            texte += "Si c'est du texte, mets-le entre guillemets. Si c'est une variable, crée-la avant de l'utiliser."
    elif isinstance(exc, pixel.ErreurPixel):
        texte, m = m, ""
    elif isinstance(exc, FileNotFoundError):
        texte = f"Le fichier « {exc.filename} » n'existe pas. Vérifie son nom, ou crée-le d'abord en l'ouvrant avec \"w\"."
    elif isinstance(exc, io.UnsupportedOperation):
        texte = "Le fichier n'est pas ouvert de la bonne façon : \"w\" pour écrire, \"a\" pour ajouter, rien du tout pour lire."
    elif isinstance(exc, ValueError) and "closed file" in m:
        texte = "Le fichier est déjà refermé. Utilise-le dans le bloc décalé, sous le with."
    elif isinstance(exc, ZeroDivisionError):
        texte = "On ne peut pas partager en zéro parts : la division par 0 est impossible."
    elif "chr()" in m:
        texte = "Aucune lettre ne porte ce numéro : il est trop grand ou négatif. Ton total repart-il bien de 0 pour chaque lettre ?"
    elif isinstance(exc, OverflowError):
        texte = "Ce nombre est devenu beaucoup trop grand pour Python."
    elif isinstance(exc, RecursionError):
        texte = "Ta fonction s'appelle elle-même sans jamais s'arrêter."
    elif isinstance(exc, IndexError):
        texte = "Tu demandes une case qui n'existe pas dans la liste ou le texte. N'oublie pas : la première case porte le numéro 0."
    elif isinstance(exc, KeyError):
        texte = f"La clé {m} n'existe pas dans ce dictionnaire. Vérifie comment elle s'écrit, ou teste-la avant avec « in »."
    elif isinstance(exc, ModuleNotFoundError):
        texte = f"Le module « {exc.name} » n'existe pas ici. Vérifie son nom."
    elif isinstance(exc, ImportError):
        texte = "Ce nom n'existe pas dans le module. Vérifie comment il s'écrit."
    elif isinstance(exc, AttributeError):
        nom = getattr(exc, "name", None) or "?"
        try:
            proche = difflib.get_close_matches(nom, [n for n in dir(exc.obj) if n[0] != "_"], 1, 0.6)
        except Exception:
            proche = []
        texte = f"« .{nom} » n'existe pas ici. " + (f"Voulais-tu écrire « .{proche[0]} » ?" if proche else "Vérifie comment ça s'écrit.")
    elif isinstance(exc, ValueError) and "int()" in m:
        texte = "int() sert à transformer un texte en nombre, mais ce texte-là n'est pas un nombre entier."
    elif isinstance(exc, TypeError):
        if "can only concatenate str" in m or ("unsupported operand" in m and "'str'" in m):
            texte = "Tu mélanges du texte et un nombre. Utilise int(...) pour obtenir un nombre, ou sépare-les par une virgule dans print."
        elif "must be str, not" in m:
            texte = "Dans un fichier, on écrit seulement du texte. Transforme ton nombre avec str(...)."
        elif "not supported between instances" in m:
            texte = "Tu compares un texte avec un nombre. Transforme le texte en nombre avec int(...)."
        elif "missing" in m and "argument" in m:
            texte = "Il manque quelque chose entre les parenthèses quand tu appelles cette fonction."
        elif "argument" in m and "given" in m:
            texte = "Tu n'as pas mis le bon nombre de choses entre les parenthèses de cette fonction."
        elif "not callable" in m:
            texte = "Tu as mis des parenthèses après quelque chose qui n'est pas une fonction."
        else:
            texte = "Cette opération ne marche pas avec ce type de valeur."
    elif isinstance(exc, RuntimeError) and "tortue" in m:
        texte = m
    else:
        texte = "Quelque chose s'est mal passé sur cette ligne."
    nom = type(exc).__name__
    if isinstance(exc, (TropDeTexte, PlusDeReponse, KeyboardInterrupt, pixel.ErreurPixel)):
        nom, m = "", ""
    return {"type": nom, "message": m, "ligne": ligne, "explication": texte}


# ───────────────────────── Exécution ─────────────────────────

def _executer(code, sortie, lire):
    """Exécute `code` dans un espace neuf. Renvoie (variables, exception ou None)."""
    espace = {"__name__": "__main__", "__builtins__": builtins}
    ancien = sys.stdout
    turtle._reinit()
    builtins.input = lire
    sys.stdout = sortie
    try:
        exec(compile(code, FICHIER, "exec"), espace)
        return espace, None
    except (SystemExit, pixel.FinTouches):
        return espace, None
    except (Exception, TropDeTexte, PlusDeReponse, KeyboardInterrupt) as exc:
        return espace, exc
    finally:
        sys.stdout = ancien
        builtins.input = _input_original
        # Un fichier ouvert sans `with` et jamais refermé doit quand même être enregistré.
        for valeur in list(espace.values()):
            if isinstance(valeur, io.IOBase) and not isinstance(valeur, _Sortie):
                valeur.close()


def lancer(code, ecrire, demander, dessiner, fichiers="{}", afficher=None, attendre=None, dormir=None, sauver=None, tenue=None):
    """Bouton « Lancer » : les textes, questions, dessins, touches et sons passent par l'écran.

    `fichiers` contient l'espace de l'enfant ; `sauver` reçoit son nouveau contenu quand il change.
    """
    sortie = _Sortie(ecrire)
    connus = json.loads(fichiers)
    _poser_fichiers(connus)
    trop_gros = False

    def relever():
        nonlocal connus, trop_gros
        actuels = _relever_fichiers()
        trop_gros = sum(map(len, actuels.values())) > MAX_FICHIERS
        if sauver and actuels != connus and not trop_gros:
            connus = actuels
            sauver(json.dumps(actuels))

    def lire(question=""):
        sortie.write(str(question))
        relever()
        return demander()

    def attendre_touche():
        relever()
        return attendre()

    turtle._envoyer = lambda action: dessiner(json.dumps(action))
    pixel._reinit()
    if afficher:
        pixel._envoyer = lambda action: afficher(json.dumps(action))
        pixel._attendre, pixel._dormir, pixel._tenue = attendre_touche, dormir, tenue
    vraie_heure, vrai_sommeil = time.time, time.sleep
    if dormir:
        # L'horloge du système peut reculer (remise à l'heure) : un chronomètre deviendrait négatif.
        depart = time.time() - time.perf_counter()
        time.time = lambda: depart + time.perf_counter()
        time.sleep = lambda s: dormir(max(0, s))  # attendre n'est pas tourner en rond
    try:
        espace, exc = _executer(code, sortie, lire)
    finally:
        time.time, time.sleep = vraie_heure, vrai_sommeil
        turtle._envoyer = pixel._envoyer = pixel._attendre = pixel._dormir = pixel._tenue = None
    relever()
    return json.dumps({"erreur": expliquer(exc, code, espace) if exc else None, "trop_gros": trop_gros})


# ───────────────────────── Vérification ─────────────────────────

def simple(texte):
    """Compare sans se soucier des majuscules ni des espaces en trop."""
    return " ".join(str(texte).lower().split())


class Essai:
    """Résultat d'une exécution du programme pendant une vérification."""

    def __init__(self, sortie, espace, trace, actions, fichiers):
        self.texte = sortie
        self.lignes = [l.strip() for l in sortie.splitlines() if l.strip()]
        self.variables = {k: v for k, v in espace.items() if not k.startswith("__")}
        self.trace = trace
        self.fichiers = fichiers
        self.formes = [a for a in actions if a["t"] not in ("note", "image")]
        self.images = []  # ce qu'on voyait à chaque pause()
        vue = []
        for a in actions:
            if a["t"] == "image":
                self.images.append(list(vue))
            elif a["t"] == "fond":
                vue = [a]
            elif a["t"] != "note":
                vue.append(a)
        self.notes = [a["nom"] for a in actions if a["t"] == "note"]
        fonds = [i for i, a in enumerate(self.formes) if a["t"] == "fond"]
        self.image = self.formes[fonds[-1]:] if fonds else self.formes  # ce qu'on voit à la fin

    def contient(self, morceau):
        return simple(morceau) in simple(self.texte)

    def montre(self, morceau):
        """Le texte est-il affiché, dans le terminal ou sur l'écran de pixel ?"""
        return self.contient(morceau) or any(
            simple(morceau) in simple(a["texte"]) for a in self.formes if a["t"] == "texte")

    def couleur(self, x, y):
        """Couleur visible au point (x, y) de l'écran à la fin du programme."""
        c = "white"
        for a in self.image:
            if (a["t"] == "fond"
                    or a["t"] == "rect" and a["x"] <= x < a["x"] + a["l"] and a["y"] <= y < a["y"] + a["h"]
                    or a["t"] == "cercle" and (a["x"] - x) ** 2 + (a["y"] - y) ** 2 <= a["r"] ** 2):
                c = a["couleur"].lower()
        return c

    def dernier(self, genre):
        """Dernière forme de ce genre encore visible ("cercle", "rect", "texte"), ou None."""
        trouves = [a for a in self.image if a["t"] == genre]
        return trouves[-1] if trouves else None

    def nombres(self):
        return [float(n) if "." in n else int(n) for n in re.findall(r"-?\d+(?:\.\d+)?", self.texte)]

    def traits(self):
        return [a for a in self.trace if a["t"] == "ligne" and
                abs(a["x1"] - a["x2"]) + abs(a["y1"] - a["y2"]) > 0.01]

    def longueurs(self):
        return [round(((a["x1"] - a["x2"]) ** 2 + (a["y1"] - a["y2"]) ** 2) ** 0.5) for a in self.traits()]

    def ferme(self):
        t = self.traits()
        return bool(t) and abs(t[0]["x1"] - t[-1]["x2"]) < 1 and abs(t[0]["y1"] - t[-1]["y2"]) < 1

    def sommets(self):
        return len({(round(a["x2"]), round(a["y2"])) for a in self.traits()})


class _ErreurProgramme(Exception):
    def __init__(self, detail, sans_fin=False):
        self.detail, self.sans_fin = detail, sans_fin


def verifier(code, controle):
    """Bouton « Vérifier » : `controle` est le petit programme de test de la mission."""
    dernier = {"texte": "", "image": []}

    def essai(reponses=(), hasard=None, touches=(), fichiers=None, images=None, appuis=(), programme=None, delais=()):
        """Lance le programme avec des réponses, des tirages, des touches et des fichiers imposés.

        `images` arrête la partie après ce nombre de pause(). `appuis` donne les touches tenues à chaque
        image : une liste, ou une fonction qui reçoit la dernière image et joue à la place du joueur.

        `delais` donne le temps, simulé, que met le joueur pour chaque réponse ou touche.

        L'espace est neuf à chaque essai : les vrais fichiers de l'enfant ne sont jamais touchés.
        """
        _poser_fichiers(fichiers or {})
        pixel._reinit(touches, images, appuis, delais)
        file, tirages = list(reponses), list(hasard or [])
        sortie = _Sortie()

        def lire(question=""):
            sortie.write(str(question))
            if not file:
                raise PlusDeReponse()
            pixel._repondre()
            rep = str(file.pop(0))
            sortie.write(rep + "\n")
            return rep

        def tirer():
            return tirages.pop(0) if len(tirages) > 1 else tirages[0]

        def piocher(suite):
            # Le tirage imposé, s'il est possible ; sinon le premier élément.
            valeur = tirer()
            return valeur if valeur in suite else suite[0]

        vrais = random.randint, random.choice
        horloges = time.time, time.perf_counter, time.monotonic, time.sleep
        time.time = time.perf_counter = time.monotonic = pixel._heure
        time.sleep = pixel.pause
        if hasard is not None:
            random.randint = lambda a, b: tirer()
            random.choice = piocher
        try:
            espace, exc = _executer(programme or code, sortie, lire)
        finally:
            random.randint, random.choice = vrais
            time.time, time.perf_counter, time.monotonic, time.sleep = horloges
        dernier["texte"] = sortie.texte()
        if exc:
            raise _ErreurProgramme(expliquer(exc, code, espace), isinstance(exc, KeyboardInterrupt))
        resultat_essai = Essai(sortie.texte(), espace, list(turtle._trace), list(pixel._trace), _relever_fichiers())
        resultat_essai.duree = pixel._Film.horloge
        dernier["image"] = resultat_essai.image[-2000:]
        return resultat_essai

    def exige(condition, message):
        if not condition:
            raise Rate(message)

    def compte(*noms):
        """Nombre d'éléments de syntaxe (For, While, If...) ou d'appels (« print ») dans le code."""
        total = 0
        for n in ast.walk(ast.parse(code)):
            if type(n).__name__ in noms:
                total += 1
            elif isinstance(n, ast.Call):
                f = n.func
                total += (getattr(f, "id", None) or getattr(f, "attr", None)) in noms
        return total

    def dans_boucle(nom):
        """La fonction `nom` est-elle appelée à l'intérieur d'un while ?"""
        return any(isinstance(n, ast.Call) and getattr(n.func, "id", None) == nom
                   for b in ast.walk(ast.parse(code)) if isinstance(b, ast.While) for n in ast.walk(b))

    def resultat(ok, message, erreur=None):
        return json.dumps({"ok": ok, "message": message, "erreur": erreur, "sortie": dernier["texte"], "image": dernier["image"]})

    try:
        compile(code, FICHIER, "exec")
        exec(compile(controle, "controle", "exec"),
             {"essai": essai, "exige": exige, "compte": compte, "dans_boucle": dans_boucle, "simple": simple, "code": code})
        return resultat(True, "")
    except SyntaxError as exc:
        return resultat(False, "Python n'arrive pas à lire ton programme.", expliquer(exc, code, {}))
    except _ErreurProgramme as exc:
        return resultat(False, SANS_FIN if exc.sans_fin else "Ton programme s'est arrêté à cause d'une erreur.", exc.detail)
    except Rate as exc:
        return resultat(False, str(exc))
    except (Exception, TropDeTexte, PlusDeReponse, KeyboardInterrupt) as exc:
        # Le contrôle a appelé une fonction de l'enfant, ou reçu une valeur à laquelle il ne s'attendait pas.
        if _cadres(exc):
            return resultat(False, SANS_FIN if isinstance(exc, KeyboardInterrupt) else "Ton programme s'est arrêté à cause d'une erreur.", expliquer(exc, code, {}))
        return resultat(False, "Je n'arrive pas à vérifier : une variable ou une fonction ne donne pas le genre de valeur attendu. Relis la consigne.")
