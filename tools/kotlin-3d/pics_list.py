# One function per picture. Its name (with - for _) is the file name.
@pic
def five_targets():
    stage('sand')
    bot(0, 1.4, 0, 1.05, 0, (28, 28))
    put('server', -4.6, .4, 0, .95, 18); put('phone', -2.35, -.4, 0, 1.0, 12); put('laptop', 0, -1.15, 0, 1.05, 0); put('t_plate', 2.35, -.4, 0, .8, 0, 'lake'); put('t_cube', 2.35, -.4, .1, 1.5, 25, 'plum'); put('machine', 4.7, .4, 0, .8, -16)
    plant(-6.3, 1.6, 0, 1.2, 'clay', 14, 3); plant(6.5, 1.6, 0, 1.1, 'teal', 14, 8)
    shot('five-targets', look=(0, 0, 1.15), lens=36)
# The null-*.jpg pictures come from the approved prototype and were rendered by nulls.py (same models, kept next to this file).
