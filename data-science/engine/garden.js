/*
 * garden.js: the invented data of the Data Science course. Every table is worked out from a seed, so the page, the
 * tests and the answers see the same rows. Cells read them as files: pd.read_csv('data/light_trial.csv').
 * What is hidden in each table on purpose stands beside it as "truth". The company's own tables (orders, customers, ...)
 * come from the Data Analytics course (data-analytics/engine/data.js).
 */
window.DS_GARDEN = String.raw`
import numpy as _n, pandas as _p
GARDEN = {}
def _table(seed):
    def d(f): GARDEN[f.__name__] = lambda: f(_n.random.default_rng(seed)); return f
    return d
_sig = lambda x: 1/(1+_n.exp(-x))

@_table(11)
def light_trial(r):        # truth: the red-blue lamp adds 2.4 cm in six weeks
    n = 48; light = _n.repeat(['white', 'red-blue'], n//2); bed = _n.tile(['A', 'B', 'C', 'D'], n//4); start = r.normal(8, 1.1, n)
    h = start + 13 + 2.4*(light == 'red-blue') + _n.where(bed == 'D', -1.2, 0) + r.normal(0, 2.3, n)
    d = _p.DataFrame({'plant': _n.arange(1, n+1), 'bed': bed, 'light': light, 'start_cm': start.round(1), 'height_cm': h.round(1)}); return d.sample(frac=1, random_state=3).sort_values('plant')

@_table(12)
def germination(r):        # truth: soaking helps tomato (+14 points), does nothing for basil, harms lavender a little
    base = {'Basil': .78, 'Tomato': .66, 'Lavender': .42}; add = {'Basil': 0, 'Tomato': .14, 'Lavender': -.05}; L = []
    for s in base:
        for t in ('dry', 'soaked'):
            for k in range(6): L.append((s, t, k+1, 50, int(r.binomial(50, base[s] + add[s]*(t == 'soaked')))))
    return _p.DataFrame(L, columns=['seed', 'treatment', 'tray', 'sown', 'sprouted'])

@_table(13)
def feeds(r):              # truth: feed B gives 0.35 kg more; plots differ by much more than that
    n = 14; plot = r.normal(6.2, 1.4, n); L = []
    for i in range(n): L += [(i+1, 'A', round(plot[i]+r.normal(0, .35), 2)), (i+1, 'B', round(plot[i]+.35+r.normal(0, .35), 2))]
    return _p.DataFrame(L, columns=['plot', 'feed', 'yield_kg'])

@_table(148)
def soils(r):              # truth: only the compost mix is better (by 60 g), the other five are equal
    names = ['clay', 'sand', 'loam', 'peat-free', 'bark', 'compost mix']; return _p.DataFrame([(s, i+1, round(float(r.normal(410 + 60*(s == 'compost mix'), 55)), 0)) for s in names for i in range(12)], columns=['soil', 'pot', 'yield_g'])

@_table(15)
def sensors(r):            # truth: bed C is 1.5 degrees warmer; -999 = no reading; bed D's thermometer sticks from 20 May to 24 May
    t = _p.date_range('2026-04-01', '2026-06-29 23:00', freq='h'); L = []; day = _n.arange(len(t))/24; w = _n.cumsum(r.normal(0, .06, len(t))); w = w - _n.linspace(0, w[-1], len(t))
    for b, off in (('A', 0), ('B', .2), ('C', 1.5), ('D', -.3)):
        temp = 16 + .07*day + 5.5*_n.sin((t.hour-9)*_n.pi/12) + w*3 + off + r.normal(0, .5, len(t)); light = _n.maximum(0, _n.sin((t.hour-5.5)*_n.pi/14.5))*_n.where((t.hour > 5) & (t.hour < 20), 1, 0)*r.uniform(.55, 1, len(t))*820
        hum = _n.clip(78 - 1.4*(temp-16) + r.normal(0, 3, len(t)), 25, 99); d = _p.DataFrame({'time': t, 'bed': b, 'temp_c': temp.round(1), 'humidity': hum.round(0), 'light': light.round(0)})
        gone = r.random(len(t)) < .012; d.loc[gone, 'temp_c'] = -999.0; d.loc[r.random(len(t)) < .02, 'humidity'] = _n.nan
        if b == 'D': k = (d.time >= '2026-05-20') & (d.time < '2026-05-25'); d.loc[k, 'temp_c'] = 21.7
        L.append(d)
    return _p.concat(L).sort_values(['time', 'bed'])

@_table(16)
def waterings(r):
    L = []
    for b in 'ABCD':
        t = _p.Timestamp('2026-04-01 07:00')
        while t < _p.Timestamp('2026-06-29'): L.append((t + _p.Timedelta(minutes=int(r.integers(0, 50))), b, round(float(r.normal(14, 2.5)), 1))); t += _p.Timedelta(days=int(r.integers(1, 4)))
    return _p.DataFrame(L, columns=['time', 'bed', 'litres']).sort_values('time')

@_table(17)
def plant_names(r):
    N = ['Monstera deliciosa', 'Ficus lyrata', "Ficus elastica 'Robusta'", 'Calathea orbifolia', "Calathea roseopicta 'Dottie'", 'Lavandula angustifolia', "Lavandula stoechas 'Papillon'", 'Hydrangea macrophylla', "Hydrangea paniculata 'Limelight'", 'Rosa canina', "Rosa 'Iceberg'", 'Tulipa gesneriana', "Tulipa 'Queen of Night'", 'Narcissus poeticus', 'Ocimum basilicum', "Ocimum basilicum 'Purple Ruffles'", 'Solanum lycopersicum', "Solanum lycopersicum 'Roma'", "Solanum lycopersicum 'Sungold'", 'Mentha spicata', 'Mentha piperita', 'Salvia rosmarinus', 'Salvia officinalis', 'Thymus vulgaris', 'Nephrolepis exaltata', 'Spathiphyllum wallisii', "Spathiphyllum 'Sensation'", 'Dracaena trifasciata', "Dracaena trifasciata 'Laurentii'", 'Pelargonium zonale']
    p = r.integers(4, 60, len(N)); size = r.choice(['9 cm', '12 cm', '17cm', '21 cm', '1.5 l', '3 l'], len(N)); care = r.choice(['Full sun; water weekly', 'half shade; water twice a week', 'Shade ; water weekly', 'full sun; water every 10 days'], len(N))
    return _p.DataFrame({'sku': ['P-%03d' % (i*7+4) for i in range(len(N))], 'name': [('  ' if i % 9 == 4 else '')+x for i, x in enumerate(N)], 'price': ['$%d.%02d' % (a, [0, 50, 95][i % 3]) for i, a in enumerate(p)], 'size': size, 'care': care})

@_table(18)
def tomatoes(r):           # truth: yield = 1.1 + 0.42 per sun hour + 0.035 per gram of feed, but only where there are 6 or more hours of sun; Roma +0.5
    n = 180; sun = r.uniform(3, 10, n); feed = r.choice([0, 10, 20, 30], n); water = r.normal(2.2, .4, n); v = r.choice(['Roma', 'Sungold', 'Gardener'], n); y = 1.1 + .42*sun + _n.where(sun >= 6, .035, .0)*feed + .5*(v == 'Roma') - .7*(water-2.2)**2 + r.normal(0, .55, n)
    return _p.DataFrame({'plant': _n.arange(1, n+1), 'variety': v, 'sun_hours': sun.round(1), 'feed_g': feed, 'water_l': water.round(2), 'yield_kg': _n.maximum(.2, y).round(2)})

@_table(19)
def harvest_raw(r):        # truth: plants 23 and 88 lack the decimal point; missing weights are the small harvests that nobody weighed
    n = 120; sun = r.uniform(3, 10, n); y = _n.maximum(.3, 1.3 + .45*sun + r.normal(0, .6, n)); w = y.round(1); w[22] = 40.0; w[87] = 52.0; w[(y < 3.4) & (r.random(n) < .6)] = _n.nan
    return _p.DataFrame({'plant': _n.arange(1, n+1), 'sun_hours': sun.round(1), 'weight_kg': w, 'picked_by': r.choice(['Milo', 'Rosa', 'Omar'], n)})

@_table(20)
def ab_checkout(r):        # truth: the short checkout lifts buying by about 1.4 points, from roughly 10%; no effect on what a buyer spends; the new page is slower on phones
    n = 24000; g = r.choice(['old', 'new'], n); dev = r.choice(['phone', 'computer'], n, p=[.64, .36]); before = _n.where(r.random(n) < .45, r.lognormal(3.1, .9, n), 0); day = r.integers(0, 14, n); base = -2.72 + .75*(dev == 'computer') + .012*_n.minimum(before, 90)
    p = _sig(base + _n.where(g == 'new', .155, 0)); buy = r.random(n) < p; spend = _n.where(buy, r.lognormal(3.15 + .008*_n.minimum(before, 90), .62, n), 0); visits = 1 + r.poisson(.5 + .8*buy)
    return _p.DataFrame({'visitor': _n.arange(100001, 100001+n), 'group': g, 'date': (_p.Timestamp('2026-05-04') + _p.to_timedelta(day, 'D')).strftime('%Y-%m-%d'), 'device': dev, 'spend_before': before.round(2), 'visits': visits, 'bought': buy.astype(int), 'spend': spend.round(2)}).sort_values(['date', 'visitor'])

@_table(110)
def ab_banner(r):          # truth: the new banner page loses slow phones before they are counted, so the split is broken
    n = 90000; g = r.choice(['old', 'new'], n); dev = r.choice(['fast phone', 'slow phone', 'computer'], n, p=[.45, .2, .35]); lost = (g == 'new') & (dev == 'slow phone') & (r.random(n) < .12); p = _n.select([dev == 'computer', dev == 'fast phone'], [.12, .07], .03)
    return _p.DataFrame({'visitor': _n.arange(1, n+1), 'group': g, 'device': dev, 'bought': (r.random(n) < p).astype(int)})[~lost]

def _subs(r, n, shift=0):
    months = r.integers(1, 37, n); plan = r.choice(['small', 'medium', 'large'], n, p=[.45, .37, .18]); price = _n.select([plan == 'small', plan == 'medium'], [14, 22], 34); skips = r.poisson(.5, n); late = r.poisson(.55 + .5*shift, n); calls = r.poisson(.25 + .35*(late > 1)); ch = r.choice(['Search', 'Instagram', 'Friend', 'Flyer'], n, p=[.38, .3, .22, .1]); gift = r.random(n) < .12; opened = _n.clip(r.beta(2.4, 2.2, n) - .06*skips, 0, 1); town = r.choice(['Saltmarsh', 'Oakford', 'Westbury', 'Elmhurst', 'Northcote'], n, p=[.34, .26, .2, .11, .09])
    z = -2.75 + .62*skips + .55*late + .35*calls - .035*months + .9*gift - 1.6*(opened-.5) + _n.select([ch == 'Instagram', ch == 'Friend'], [.35, -.45], 0) + shift*(-.2 + .5*(plan == 'large'))
    left = r.random(n) < _sig(z); return _p.DataFrame({'customer': _n.arange(1, n+1), 'plan': plan, 'price': price, 'months': months, 'channel': ch, 'town': town, 'gift': gift.astype(int), 'skipped_boxes': skips, 'late_deliveries': late, 'support_calls': calls, 'emails_opened': opened.round(2), 'left': left.astype(int)})
@_table(22)
def subscribers(r):        # truth: skipped boxes, late deliveries and gifts drive leaving. "goodbye_email" is filled in after the customer has left: a leak
    d = _subs(r, 4000); d.insert(11, 'goodbye_email', ((d.left == 1) & (r.random(4000) < .9)).astype(int)); return d
@_table(23)
def subscribers_autumn(r): d = _subs(r, 2500, 1); d.customer += 4000; return d     # truth: deliveries got worse, and the large plan became dear

@_table(24)
def subscriptions_time(r): # truth: median life about 14 months; the monthly plan ends faster than the yearly one (hazard ratio about 1.9); a welcome call helps (0.7)
    n = 900; plan = r.choice(['monthly', 'yearly'], n, p=[.6, .4]); call = r.random(n) < .4; h = _n.where(plan == 'monthly', .058, .030)*_n.where(call, .7, 1); life = r.exponential(1/h); start = r.uniform(0, 30, n); seen = 30 - start; t = _n.minimum(life, seen)
    return _p.DataFrame({'customer': _n.arange(1, n+1), 'plan': plan, 'welcome_call': call.astype(int), 'months': _n.maximum(.1, t).round(1), 'ended': (life <= seen).astype(int)})

@_table(25)
def deliveries(r):         # truth: the average grows by 0.9 hours per 10 km, the slowest tenth by more than twice that
    n = 1500; km = r.gamma(2.2, 9, n); rain = r.random(n) < .3; wd = r.choice(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], n); h = 5 + .05*km + 1.6*rain + 1.2*(wd == 'Mon') + r.exponential(.8 + .045*km, n)
    return _p.DataFrame({'delivery': _n.arange(1, n+1), 'weekday': wd, 'rain': rain.astype(int), 'distance_km': km.round(1), 'weight_kg': r.gamma(2, 2.2, n).round(1), 'hours': h.round(2)})

@_table(26)
def loyalty_card(r):       # truth: the card lifts weekly sales of Harbour Street and Mill Lane by 6% from week 27 on; everybody grows by 0.3% a week
    L = []; wk = r.normal(0, .035, 52)
    for s, b, c in (('Harbour Street', 8200, 1), ('Mill Lane', 6100, 1), ('Station Road', 4700, 0), ('Garden Bridge', 5500, 0)):
        for w in range(1, 53): L.append((s, w, c, int(w >= 27), round(float(b*_n.exp(.003*w + .16*_n.sin((w-9)*_n.pi/26) + wk[w-1] + .058*c*(w >= 27) + r.normal(0, .025))), 0)))
    return _p.DataFrame(L, columns=['shop', 'week', 'card_shop', 'after', 'sales'])
@_table(27)
def card_customers(r):     # truth: the card adds $6 a month. Card holders already spent more before (they are keener gardeners)
    n = 3200; keen = r.normal(0, 1, n); age = _n.clip(r.normal(46, 14, n), 18, 85); dist = r.gamma(2, 2.4, n); before = _n.maximum(0, 38 + 14*keen - 1.1*dist + r.normal(0, 7, n)); card = r.random(n) < _sig(-1 + .078*(before-33) - .14*(dist-4.8) + .012*(age-46)); after = _n.maximum(0, 7 + .82*before - .25*dist + 6*card + r.normal(0, 9, n))
    return _p.DataFrame({'customer': _n.arange(1, n+1), 'age': age.round(0).astype(int), 'distance_km': dist.round(1), 'spend_before': before.round(2), 'card': card.astype(int), 'spend_after': after.round(2)})
@_table(28)
def points_line(r):        # truth: at 500 points customers get free delivery, which adds $9 to next year's monthly spend
    n = 2600; p = _n.clip(r.normal(430, 150, n), 20, 980).round(0); y = 18 + .052*p + 9*(p >= 500) + r.normal(0, 11, n); return _p.DataFrame({'customer': _n.arange(1, n+1), 'points': p.astype(int), 'free_delivery': (p >= 500).astype(int), 'monthly_spend': _n.maximum(0, y).round(2)})
@_table(112)
def vouchers(r):           # truth: a voucher adds $5. Staff give it rather to people who look undecided and spend less; on rainy days they give out more
    n = 5000; rain = r.random(n) < .35; und = r.normal(0, 1, n); v = r.random(n) < _sig(-1.1 + 1.9*rain + .9*und); y = 34 + 5*v - 6*und + r.normal(0, 9, n); return _p.DataFrame({'customer': _n.arange(1, n+1), 'rain': rain.astype(int), 'voucher': v.astype(int), 'spend_next_month': _n.maximum(0, y).round(2)})
@_table(30)
def partner_shops(r):      # truth: Oakford opens a café in week 61 and gains about 9% a week
    T = 100; f = _n.cumsum(r.normal(0, .012, (T, 3)), 0); s = _n.sin(_n.arange(T)*2*_n.pi/52); D = {'week': _n.arange(1, T+1)}; names = ['Oakford', 'Saltmarsh', 'Westbury', 'Elmhurst', 'Northcote', 'Riverton', 'Hillside', 'Ashby', 'Fernley', 'Kingsmoor']
    W = r.uniform(.2, 1.2, (10, 3)); W[0] = .5*W[1] + .3*W[4] + .2*W[7]; lev = r.uniform(4.2, 9.5, 10); lev[0] = .5*lev[1] + .3*lev[4] + .2*lev[7]; amp = r.uniform(.05, .3, 10); amp[0] = .5*amp[1] + .3*amp[4] + .2*amp[7]
    for i, x in enumerate(names): D[x] = (lev[i]*(1 + f @ W[i] + amp[i]*s + r.normal(0, .012, T))*(1 + .09*((_n.arange(T) >= 60) & (i == 0)))).round(2)
    return _p.DataFrame(D)

@_table(31)
def daily_orders(r):       # truth: +7 orders per extra sunny hour above 5 in spring and summer, +35% on offer days, the year repeats, a slow trend up
    t = _p.date_range('2023-01-01', '2026-06-30'); n = len(t); doy = t.dayofyear.values; sun = _n.clip(5.2 + 4.2*_n.sin((doy-80)*2*_n.pi/365) + r.normal(0, 2.3, n), 0, 14); wk = _n.array([.82, .84, .9, .97, 1.12, 1.35, 1.0])[t.dayofweek]
    season = 1 + .42*_n.exp(-((doy-128)/38.)**2) + .16*_n.exp(-((doy-345)/14.)**2) - .12*((doy < 45) | (doy > 358)); offer = (r.random(n) < .035); hol = _n.isin(t.strftime('%m-%d'), ['01-01', '05-01', '12-25', '12-26']); e = _n.zeros(n)
    for i in range(1, n): e[i] = .45*e[i-1] + r.normal(0, .05)
    mu = (118 + .035*_n.arange(n))*wk*season*(1 + .35*offer)*_n.exp(e) + 3.2*_n.maximum(0, sun-5)*season; mu = _n.where(hol, mu*.2, mu); return _p.DataFrame({'date': t.strftime('%Y-%m-%d'), 'orders': r.poisson(mu), 'sunshine_h': sun.round(1), 'offer': offer.astype(int), 'holiday': hol.astype(int)})

@_table(32)
def pests(r):              # truth: a net cuts the count to 45%; counts vary more than Poisson allows
    n = 160; net = r.random(n) < .5; area = r.choice([2, 4, 6, 8], n); warm = r.normal(19, 3, n); mu = area*_n.exp(.35 + .07*(warm-19) - .8*net); return _p.DataFrame({'bed': _n.arange(1, n+1), 'area_m2': area, 'net': net.astype(int), 'temp_c': warm.round(1), 'snails': r.poisson(mu*r.gamma(1.6, 1/1.6, n))})
@_table(129)
def school_gardens(r):     # truth: watering by hand adds 1.8 cm; gardens differ (sd 2.4), beds differ (sd 1.5)
    L = []
    for g in range(12):
        G = r.normal(0, 2.4); m = 'by hand' if g % 2 else 'by hose'
        for b in range(4):
            B = r.normal(0, 1.5)
            for k in range(8): L.append(('G%02d' % (g+1), 'G%02d-%d' % (g+1, b+1), m, round(float(24 + 1.8*(g % 2) + G + B + r.normal(0, 2)), 1)))
    return _p.DataFrame(L, columns=['garden', 'bed', 'watering', 'height_cm'])
@_table(34)
def survey(r):             # truth: young people answer less often; 41% of everybody wants repair workshops, but it depends on age
    A = ['18-34', '35-54', '55+']; n = [70, 150, 280]; p = [.62, .42, .22]; return _p.concat([_p.DataFrame({'age_group': a, 'wants_workshops': (r.random(k) < q).astype(int), 'visits_a_month': 1 + r.poisson(1 + .4*i, k)}) for i, (a, k, q) in enumerate(zip(A, n, p))]).sample(frac=1, random_state=1).reset_index(drop=True)
@_table(35)
def habits(r):             # truth: four kinds of customers: regulars, gift buyers, online planners, project gardeners
    C = [(4.2, 21, .08, .30, 1.9), (.5, 46, .35, .12, 1.2), (1.3, 38, .92, .22, 3.4), (1.7, 96, .3, .62, 5.8)]; N = [230, 160, 140, 90]; L = []
    for (v, s, o, t, i), n in zip(C, N): L.append(_p.DataFrame({'visits_a_month': _n.maximum(.1, r.normal(v, v*.24, n)).round(1), 'basket': _n.maximum(4, r.normal(s, s*.2, n)).round(2), 'share_online': _n.clip(r.normal(o, .09, n), 0, 1).round(2), 'share_tools': _n.clip(r.normal(t, .08, n), 0, 1).round(2), 'items_per_order': _n.maximum(1, r.normal(i, .5, n)).round(1)}))
    d = _p.concat(L).sample(frac=1, random_state=5).reset_index(drop=True); d['year_spend'] = (d.visits_a_month*d.basket*12*r.uniform(.8, 1.1, len(d))).round(0); d.insert(0, 'customer', _n.arange(1, len(d)+1)); return d

_GOOD = {'plant': ['the {p} arrived healthy and strong', 'my {p} is growing beautifully', 'the {p} has new leaves already', 'such a lush green {p}', 'the {p} looks even better than in the photo'], 'delivery': ['delivery was quick', 'the box came a day early', 'everything was packed with great care', 'the driver was friendly', 'arrived on time and safely packed'], 'service': ['the team answered my question within an hour', 'Rosa gave me great advice', 'very helpful staff', 'they replaced it without any fuss'], 'price': ['good value for the money', 'a fair price', 'cheaper than the garden centre']}
_BAD = {'plant': ['the {p} had brown leaves', 'my {p} died within a week', 'the {p} was full of little flies', 'the {p} is much smaller than expected', 'the roots of the {p} were rotten'], 'delivery': ['the box came four days late', 'the parcel was crushed', 'soil everywhere in the box', 'delivery was left in the rain', 'still waiting for half of my order'], 'service': ['nobody answered my email', 'I waited forty minutes on the phone', 'the refund took weeks', 'the staff seemed annoyed'], 'price': ['far too expensive', 'the delivery fee is a joke', 'not worth the money']}
_PL = ['fern', 'monstera', 'lavender', 'basil', 'calathea', 'snake plant', 'peace lily', 'rose', 'tomato plant', 'hydrangea']; _TAIL_G = ['Will order again.', 'Thank you!', 'Very happy.', 'Highly recommended.', '', '', '']; _TAIL_B = ['Very disappointed.', 'Never again.', 'I want my money back.', 'Not good.', '', '', '']
def _review(r, topic, good):
    D = _GOOD if good else _BAD; a = str(r.choice(D[topic])); s = a[0].upper() + a[1:]
    if r.random() < .5: o = str(r.choice([k for k in D if k != topic])); mix = r.random() < .22; s += (', but ' if mix else ' and ') + str(r.choice((_BAD if good else _GOOD)[o] if mix else D[o]))
    s += '. ' + str(r.choice(_TAIL_G if good else _TAIL_B)); return s.replace('{p}', str(r.choice(_PL))).strip()
@_table(36)
def reviews(r):            # truth: 38% are complaints; half of the complaints are about delivery
    n = 2000; good = r.random(n) < .62; topic = [str(r.choice(['plant', 'delivery', 'service', 'price'], p=[.45, .25, .2, .1] if g else [.27, .48, .15, .1])) for g in good]; month = r.integers(1, 7, n)
    d = _p.DataFrame({'review': _n.arange(1, n+1), 'month': ['2026-%02d' % m for m in month], 'text': [_review(r, t, g) for t, g in zip(topic, good)], 'stars': _n.where(good, r.choice([4, 5], n, p=[.35, .65]), r.choice([1, 2, 3], n, p=[.45, .35, .2])), 'complaint': (~good).astype(int)}); d['topic'] = topic; return d
@_table(37)
def labels(r):             # truth: the model misses 20% of the complaints and wrongly flags 6%; people A and B agree well, C reads carelessly
    n = 1500; true = r.random(n) < .30; flip = lambda t, miss, wrong: _n.where(t, r.random(n) >= miss, r.random(n) < wrong).astype(int); d = _p.DataFrame({'review': _n.arange(1, n+1), 'model': flip(true, .20, .06), 'person_a': flip(true, .04, .02), 'person_b': flip(true, .05, .02), 'person_c': flip(true, .3, .14)}).astype({'person_a': 'Int64', 'person_b': 'Int64', 'person_c': 'Int64'})
    d.loc[300:, ['person_a', 'person_b', 'person_c']] = _p.NA; return d

@_table(38)
def delivery_test(r):      # truth: free delivery lifts buying by 1.2 points for new customers and not at all for old ones, and lowers the margin per order by $4.20. 212 visitors are in the file twice, and 6 test accounts of the staff buy every day
    n = 30000; g = r.choice(['fee', 'free'], n); new = r.random(n) < .55; day = r.integers(0, 21, n); before = _n.where(new, 0, r.lognormal(3.2, .8, n)); p = _n.where(new, .052 + .012*(g == 'free'), .118); buy = r.random(n) < p; val = _n.where(buy, r.lognormal(3.45, .5, n), 0); margin = _n.where(buy, val*.38 - 4.2*(g == 'free'), 0)
    d = _p.DataFrame({'visitor': _n.arange(500001, 500001+n), 'group': g, 'day': day+1, 'customer': _n.where(new, 'new', 'returning'), 'spend_before': before.round(2), 'bought': buy.astype(int), 'order_value': val.round(2), 'margin': margin.round(2)}); s = _p.DataFrame({'visitor': _n.arange(1, 7), 'group': ['free']*5+['fee'], 'day': 1, 'customer': 'returning', 'spend_before': 999.0, 'bought': 1, 'order_value': 1500.0, 'margin': 570.0}); return _p.concat([d, d.sample(212, random_state=2), s]).sample(frac=1, random_state=9)
@_table(39)
def card_panel(r):         # truth: +$4.50 a month from the card; those who join are keener and were already on the way up in the two months before they join
    n = 1400; keen = r.normal(0, 1, n); join = _n.where(r.random(n) < _sig(-.5 + .9*keen), r.integers(7, 13, n), 99); L = []
    for m in range(1, 19): L.append(_p.DataFrame({'customer': _n.arange(1, n+1), 'month': m, 'joined': join, 'spend': _n.maximum(0, 36 + 11*keen + .25*m + 3*_n.sin(m*_n.pi/6) + 4.5*(m >= join) + 2.5*((m >= join-2) & (m < join)) + r.normal(0, 8, n)).round(2)}))
    d = _p.concat(L); d['joined'] = d.joined.where(d.joined < 99).astype('Int64'); return d
@_table(40)
def shop_days(r):          # truth: nothing at all happens: pure noise, for hunting patterns that aren't there
    t = _p.date_range('2026-01-01', periods=180); d = _p.DataFrame({'date': t.strftime('%Y-%m-%d'), 'sales': r.normal(1000, 120, 180).round(0)}); 
    for i, c in enumerate(['apron_colour', 'window', 'music', 'coffee', 'greeting', 'sign', 'door', 'scent', 'shift', 'moon']): d[c] = r.choice([['green', 'brown'], ['fern', 'rose'], ['jazz', 'folk'], ['yes', 'no'], ['hello', 'hi'], ['old', 'new'], ['open', 'shut'], ['mint', 'none'], ['early', 'late'], ['waxing', 'waning']][i], 180)
    return d
@_table(41)
def wide_sales(r):
    d = {'product': ['Fern', 'Monstera', 'Lavender', 'Basil', 'Rose']}
    for i, m in enumerate(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']): d[m] = r.integers(20, 140, 5)
    return _p.DataFrame(d)
@_table(224)
def box_test(r):           # truth: the new box adds $1.00 to a subscriber's spending in four weeks; the four weeks before explain about half of the differences
    n = 4200; taste = r.normal(0, 1, n); g = r.choice(['old', 'new'], n); b = _n.maximum(0, 44 + 14*taste + r.normal(0, 9, n)); a = _n.maximum(0, 46 + 14*taste + 1.0*(g == 'new') + r.normal(0, 9, n))
    return _p.DataFrame({'subscriber': _n.arange(1, n+1), 'group': g, 'spend_before': b.round(2), 'spend': a.round(2)})
@_table(225)
def card_spring(r):        # truth: +$3.20 a month from the card; keen customers take it more often, and so do people who have just moved, whose spending grows by $0.90 a month anyway
    n = 2000; keen = r.normal(0, 1, n); moved = (r.random(n) < .25).astype(int); dist = r.gamma(2.2, 2.4, n); card = (r.random(n) < _sig(-1.1 + .8*keen + 1.5*moved)).astype(int); L = []
    for m in range(1, 13): L.append(_p.DataFrame({'customer': _n.arange(1, n+1), 'moved': moved, 'distance_km': dist.round(1), 'card': card, 'month': m, 'spend': _n.maximum(0, 36 + 10*keen - .4*dist + 2*_n.sin(m*_n.pi/6) + .9*moved*(m-1) + 3.2*card*(m >= 7) + r.normal(0, 7, n)).round(2)}))
    return _p.concat(L)
`;
