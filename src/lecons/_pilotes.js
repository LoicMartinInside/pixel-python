// Morceaux de contrôle communs aux jeux animés du niveau 4.
export const PILOTES = `
def rond(image, couleur=None):
    c = [a for a in image if a["t"] == "cercle" and (couleur is None or a["couleur"] == couleur)]
    return c[-1] if c else None
def raquette(image):
    c = [a for a in image if a["t"] == "rect" and a["y"] >= 250]
    return c[-1] if c else None
def suivre(image):
    "Joue tout seul : garde la raquette sous la balle."
    b, r = rond(image), raquette(image)
    if not b or not r:
        return []
    ecart = b["x"] - (r["x"] + r["l"] / 2)
    return ["droite"] if ecart > 6 else ["gauche"] if ecart < -6 else []
def film(r, n=2):
    exige(len(r.images) >= n, "Ton jeu ne tourne pas. Il faut une boucle avec effacer(), le dessin, puis pause(0.03).")
    return r.images
`
