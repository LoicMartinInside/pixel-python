// Touches lisibles en temps réel par appuyee() ; leur rang sert de case dans la mémoire partagée.
export const TOUCHES = ['haut', 'bas', 'gauche', 'droite', 'espace', 'entrée', ...'abcdefghijklmnopqrstuvwxyz0123456789']
export const TAILLE_REPONSE = 4096
export const DEBUT_TOUCHES = 8 + TAILLE_REPONSE
