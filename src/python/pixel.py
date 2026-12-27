"""Écran, clavier et son, avec des commandes simples. Module propre à Pixel Python.

L'écran mesure 400 sur 300. Le point (0, 0) est en haut à gauche et y descend.
"""
__all__ = ["effacer", "rectangle", "cercle", "ecrire", "touche", "appuyee", "note", "bip", "pause"]

LARGEUR, HAUTEUR = 400, 300
_MAX = 20000
_DEMI_TONS = {"do": 0, "ré": 2, "re": 2, "mi": 4, "fa": 5, "sol": 7, "la": 9, "si": 11}

_trace = []
_touches = []
_envoyer = _attendre = _dormir = _tenue = None  # fournis par l'application quand le programme est lancé en vrai


class ErreurPixel(ValueError):
    """Le message est destiné à l'enfant."""


class FinTouches(BaseException):
    """Pendant une vérification, il n'y a plus de touche à donner : la partie s'arrête là."""


class _Film:
    """Pendant une vérification : nombre d'images à jouer et touches tenues à chaque image."""
    limite = None
    appuis = ()
    numero = 0
    lu = None  # (numéro, touches tenues)
    horloge = 0.0  # temps simulé, en secondes
    delais = []  # temps mis par le joueur pour chaque réponse


def _repondre():
    """Le joueur met un peu de temps à répondre (simulé)."""
    if _Film.delais:
        _Film.horloge += _Film.delais.pop(0)


def _heure():
    _Film.horloge += 0.0005  # le temps avance toujours un peu : une boucle qui attend l'heure finit par sortir
    return 1_800_000_000 + _Film.horloge


def _reinit(touches=(), images=None, appuis=(), delais=()):
    _trace.clear()
    _touches[:] = list(touches)
    _Film.limite, _Film.appuis, _Film.numero, _Film.lu = images, appuis, 0, None
    _Film.horloge, _Film.delais = 0.0, list(delais)


def _derniere_image():
    """Formes de la dernière image terminée par pause()."""
    fin = len(_trace) - 1
    while fin >= 0 and _trace[fin]["t"] != "image":
        fin -= 1
    debut = fin - 1
    while debut >= 0 and _trace[debut]["t"] not in ("fond", "image"):
        debut -= 1
    return [a for a in _trace[max(debut, 0):max(fin, 0)] if a["t"] not in ("note", "image")]


def _tenues():
    n = _Film.numero
    if _Film.lu is None or _Film.lu[0] != n:
        a = _Film.appuis
        t = a(_derniere_image()) if callable(a) else a[n] if n < len(a) else ()
        _Film.lu = n, (t,) if isinstance(t, str) else tuple(t or ())
    return _Film.lu[1]


def _noter(**action):
    if _envoyer:
        _envoyer(action)
        return
    if len(_trace) >= (_MAX if _Film.limite is None else 15 * _MAX):
        raise ErreurPixel("Ton programme dessine sans jamais s'arrêter. Il manque peut-être touche() ou pause() dans ta boucle.")
    _trace.append(action)


def _nombres(**valeurs):
    for nom, v in valeurs.items():
        if isinstance(v, bool) or not isinstance(v, (int, float)):
            raise ErreurPixel(f"« {nom} » doit être un nombre, mais il vaut {v!r}.")


def effacer(couleur="white"):
    _noter(t="fond", couleur=str(couleur))


def rectangle(x, y, largeur, hauteur, couleur="black"):
    _nombres(x=x, y=y, largeur=largeur, hauteur=hauteur)
    _noter(t="rect", x=x, y=y, l=largeur, h=hauteur, couleur=str(couleur))


def cercle(x, y, rayon, couleur="black"):
    _nombres(x=x, y=y, rayon=rayon)
    _noter(t="cercle", x=x, y=y, r=abs(rayon), couleur=str(couleur))


def ecrire(texte, x, y, couleur="black", taille=24):
    _nombres(x=x, y=y, taille=taille)
    _noter(t="texte", texte=str(texte), x=x, y=y, couleur=str(couleur), taille=taille)


def touche():
    """Attend qu'on appuie sur une touche et donne son nom."""
    if _attendre:
        return _attendre()
    if not _touches:
        raise FinTouches()
    _repondre()
    return _touches.pop(0)


def pause(secondes):
    _nombres(secondes=secondes)
    if _dormir:
        _dormir(max(0, min(secondes, 60)))
        return
    _Film.horloge += max(0, secondes)
    if _Film.limite is not None:
        _trace.append({"t": "image"})
        _Film.numero += 1
        if _Film.numero >= _Film.limite:
            raise FinTouches()


_NOMS = ["haut", "bas", "gauche", "droite", "espace", "entrée", *"abcdefghijklmnopqrstuvwxyz0123456789"]


def appuyee(nom):
    """Dit tout de suite si une touche est enfoncée, sans attendre."""
    if nom not in _NOMS:
        raise ErreurPixel(f"Je ne connais pas la touche « {nom} ». Exemples : \"haut\", \"bas\", \"gauche\", \"droite\", \"espace\", \"a\".")
    if _tenue:
        return bool(_tenue(_NOMS.index(nom)))
    return nom in _tenues()


def note(nom, duree=0.5):
    """Joue une note et attend sa fin : "do", "ré"... "si". "do2" est le do plus aigu."""
    duree = _sonner(nom, duree)
    if _dormir:
        _dormir(duree)
    else:
        _Film.horloge += duree


def bip(nom="la", duree=0.1):
    """Joue une note sans arrêter le programme : idéal dans un jeu."""
    _sonner(nom, duree)


def _sonner(nom, duree):
    _nombres(duree=duree)
    base = str(nom).strip().lower()
    aigu = base.endswith("2")
    base = base[:-1] if aigu else base
    if base not in _DEMI_TONS:
        raise ErreurPixel(f"Je ne connais pas la note « {nom} ». Il y a : do, ré, mi, fa, sol, la, si.")
    duree = max(0, min(duree, 5))
    _noter(t="note", nom=base.replace("re", "ré") + ("2" if aigu else ""), ton=_DEMI_TONS[base] + 12 * aigu, duree=duree)
    return duree
