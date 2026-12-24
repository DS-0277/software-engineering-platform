// 22.5 · lab: take a real screen apart. Tap a part of the phone, or a line of the code, to see which view makes it
(function () {
  var P = {
    screen: ['VStack', 'The whole screen: three parts, one below the other.', 'VStack(spacing: 16) {'],
    photo: ['ZStack', 'Two layers: the photo at the back, the label on top. The alignment puts the label into a corner.', '    ZStack(alignment: .topLeading) {'],
    img: ['Image', 'The photo itself. resizable() lets it follow its frame.', '        Image("croissant").resizable().scaledToFill()'],
    badge: ['Text', 'A text with padding, and then a capsule behind both. The other way round, the capsule would be too tight.', '        Text("New").padding(6).background(.orange, in: .capsule)'],
    info: ['HStack', 'Two things next to each other: the texts on the left, the price on the right.', '    HStack {'],
    names: ['VStack', 'The name above the subtitle, both starting at the left edge.', '        VStack(alignment: .leading) {'],
    name: ['Text', 'The name in a text style that grows with the settings.', '            Text("Croissant").font(.title2.bold())'],
    sub: ['Text', 'secondary makes it quieter, in light and in dark mode.', '            Text("Butter, 24 hours").foregroundStyle(.secondary)'],
    spacer: ['Spacer', 'You cannot see it. It takes all the width that is left, and pushes the price to the edge.', '        Spacer()'],
    price: ['Text', 'A number with a currency format. The phone writes it the way people do in their country.', '        Text(2.40, format: .currency(code: "GBP"))'],
    button: ['Button', 'The label is as wide as possible, so the button is wide too.', '    Button { } label: { Text("Add to basket").frame(maxWidth: .infinity) }']
  }, CLOSE = { badge: '    }', sub: '        }', price: '    }', button: '}' };
  FWMAP.apart({ lesson: 'swiftuiviews', after: 'How it works', name: 'sw-take-apart', title: 'Take a screen apart', what: 'view', parts: P, close: CLOSE,
    screen: '<div class="sw-ap" data-p="screen"><div data-p="photo" class="sw-ap-photo"><span data-p="img">🥐</span><b data-p="badge">New</b></div><div data-p="info" class="sw-ap-info"><div data-p="names"><b data-p="name">Croissant</b><small data-p="sub">Butter, 24 hours</small></div><i data-p="spacer"></i><span data-p="price">£2.40</span></div><div data-p="button" class="sw-ap-btn">Add to basket</div></div>' });
})();
