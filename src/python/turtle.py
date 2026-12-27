"""Petite tortue compatible avec le module `turtle` de Python (les commandes les plus courantes).

Chaque mouvement est ajouté à `_trace`, que l'application rejoue sur le dessin.
"""
import math as _math

_trace = []
_envoyer = None  # fonction appelée à chaque mouvement (fournie par l'application)
_MAX = 20000


class _Etat:
    pass


_e = _Etat()


def _reinit():
    _trace.clear()
    _e.x = _e.y = 0.0
    _e.cap = 0.0
    _e.baisse = True
    _e.trait = "black"
    _e.fond = "black"
    _e.taille = 3


def _noter(**action):
    if len(_trace) >= _MAX:
        raise RuntimeError("La tortue est épuisée : elle a fait trop de mouvements !")
    _trace.append(action)
    if _envoyer:
        _envoyer(action)


def _aller(x, y):
    x, y = float(x), float(y)
    _noter(t="ligne" if _e.baisse else "saut", x1=_e.x, y1=_e.y, x2=x, y2=y,
           couleur=_e.trait, taille=_e.taille, cap=_e.cap)
    _e.x, _e.y = x, y


def forward(distance):
    a = _math.radians(_e.cap)
    _aller(_e.x + distance * _math.cos(a), _e.y + distance * _math.sin(a))


def backward(distance):
    forward(-distance)


def left(angle):
    _e.cap = (_e.cap + angle) % 360
    _noter(t="tourne", cap=_e.cap)


def right(angle):
    left(-angle)


def setheading(angle):
    _e.cap = float(angle) % 360
    _noter(t="tourne", cap=_e.cap)


def goto(x, y=None):
    if y is None:
        x, y = x
    _aller(x, y)


def home():
    goto(0, 0)
    setheading(0)


def circle(rayon, angle=360):
    n = max(8, int(abs(angle) / 10))
    pas = angle / n
    corde = 2 * rayon * _math.sin(_math.radians(pas) / 2)
    signe = 1 if rayon >= 0 else -1
    left(signe * pas / 2)
    for i in range(n):
        forward(abs(corde))
        left(signe * (pas if i < n - 1 else pas / 2))


def penup():
    _e.baisse = False


def pendown():
    _e.baisse = True


def isdown():
    return _e.baisse


def pensize(taille=None):
    if taille is None:
        return _e.taille
    _e.taille = taille


def color(trait, fond=None):
    _e.trait = trait
    _e.fond = fond or trait


def pencolor(c):
    _e.trait = c


def fillcolor(c):
    _e.fond = c


def begin_fill():
    _noter(t="debut_fond", x=_e.x, y=_e.y)


def end_fill():
    _noter(t="fin_fond", couleur=_e.fond)


def dot(taille=10, couleur=None):
    _noter(t="point", x=_e.x, y=_e.y, taille=taille, couleur=couleur or _e.trait)


def bgcolor(c):
    _noter(t="papier", couleur=c)


def position():
    return (round(_e.x, 6), round(_e.y, 6))


def xcor():
    return round(_e.x, 6)


def ycor():
    return round(_e.y, 6)


def heading():
    return _e.cap


def _rien(*_a, **_k):
    """Commandes sans effet ici, acceptées pour que les programmes d'ailleurs fonctionnent."""


speed = shape = hideturtle = showturtle = done = mainloop = tracer = update = title = setup = _rien
fd, bk, back, lt, rt, seth = forward, backward, backward, left, right, setheading
up, pu, down, pd, width, setpos, setposition, pos, ht, st = (
    penup, penup, pendown, pendown, pensize, goto, goto, position, hideturtle, showturtle)


class Turtle:
    """Permet d'écrire `t = turtle.Turtle()` : il n'y a ici qu'une seule tortue."""

    def __getattr__(self, nom):
        if nom.startswith("_") or nom not in globals():
            raise AttributeError(f"'Turtle' object has no attribute '{nom}'")
        return globals()[nom]


class Screen(Turtle):
    pass


_reinit()
