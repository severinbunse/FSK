// from the film pages in Current Content/posts/de: director, credits and the opening of the synopsis
const films = {
    'Rose': {
        img: 'rose.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3473205031',
        by: 'Ein Film von Markus Schleinzer',
        credits: 'DE/AT 2026, 93 Min., Deutsch OmeU',
        text: '<em>Rose</em> war der Film aus dem Wettbewerb der diesjährigen Berlinale, über den wohl im positiven Sinn am meisten gesprochen wurde, und das nicht nur wegen der verdient mit dem Silbernen Bären ausgezeichneten Hauptdarstellerin Sandra Hüller. Die dritte Regiearbeit des österreichischen Schauspielers und Casting-Direktors Markus Schleinzer ist zugänglicher als die beiden vorherigen Filme <em>Michael</em> und <em>Angelo</em>, aber immer noch faszinierend eigen. …',
    },
    'The North': {
        img: 'thenorth.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3496829000',
        by: 'Ein Film von Bart Schrijver',
        credits: 'NL 2025, 130 Min., engl./niederländische OmU',
        text: 'Ein Muss für Schottland-(insbesondere-Highlands)-Sehnsüchtige, Wanderbegeisterte, alle, die ruhige Filme oder großartige Landschaften auf großer Leinwand sehen möchten oder das Drama zweier Freunde, die sich wiederfinden wollen. Chris und Lluis befinden sich nach zehn Jahren der Trennung mit Rucksäcken bepackt auf einem 600km langen Wandertrail durch den Norden Schottlands zum Cape Wrath, dem nordwestlichsten Punkt des Festlandes. …',
    },
    'Was An Empfindsamkeit Bleibt': {
        img: 'Wasanempfindsamkeitbleibt.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3467505070',
        by: 'Ein Film von Daniela Magnani Hüller',
        credits: 'DE 2026, 91 Min., deutsch portugiesische OmU, am 14.5. mit englischen Untertiteln',
        text: 'Regisseurin Daniela Magnani Hüller hat vor 14 Jahren einen Femizidversuch durch einen damaligen Mitschüler überlebt. In ihrem Dokumentarfilm nähert sie sich der Tat und ihrer Reflexion über die Tat in einer fragmentarischen Erzählung. Vor allem spricht sie mit den Menschen, deren Handeln/Nicht-Handeln damals für sie eine wichtige Rolle gespielt hat. …',
    },
    'Eagles Of The Republic': {
        img: 'eaglesoftherepublic1.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3491929210',
        by: 'Ein Film von Tarik Saleh',
        credits: 'SE/DK/FI/FR/DE 2026, 125 Min., arabische OmU',
        text: 'Tarik Salehs neuer Film <em>Eagles of the Republic</em> beginnt mit handgezeichneten Postern aus der großen Zeit des ägyptischen Kinos. Das ist nicht nur Nostalgie, sondern auch ein Statement, ein persönliches, politisches und ästhetisches. …',
    },
    'Wolves': {
        img: 'wolves.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3496829582',
        by: 'Ein Film von Jonas Ulrich',
        credits: 'CH 2025, 96 Min., engl, schweizerdeutsch OmU',
        text: 'Mittendrin in der Black-Metal-Szene ist Regisseur Jonas Ulrich mit seinem Film <em>Wolves</em>, aber nicht nur das. Beim Max-Ophüls-Preis in Saarbrücken erhielt er den Preis der Jugendjury und den der Filmkritik.',
    },
    'Wolken Über Lützerath': {
        img: 'wolkenueberluetzerath.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3200509648',
        by: 'Ein Film von Lukas Reiter',
        credits: 'DE 2025, 110 Min., deutsche OmeU',
        text: 'In Lützerath verläuft für Blinker, Ronni und die Bundestagsabgeordnete Kathrin Henneberger die 1,5-Grad-Grenze. Auf unterschiedliche Art kämpfen sie für den Erhalt des Dorfes im rheinischen Braunkohlerevier. Während Blinker auf Barrikaden setzt und Ronni sich auf die Medienstrategie der Besetzung konzentriert, versucht die örtliche Grünen-Abgeordnete den Protest zu unterstützen und muss eine schwere Niederlage einstecken, als die Ampelkoalition dem Kohlekompromiss mit RWE zustimmt – der zwar den Ausstieg bis 2030 festhält, aber Lützerath dem Konzern opfert. …',
    },
    'Mauern Aus Sand': {
        img: 'MauernAusSand.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3497008867',
        by: 'Ein Film von Čejen Černić Čanak',
        credits: 'HR/LT 2025, 88 Min., kroatische Originalfassung mit deutschen Untertiteln',
        text: 'Die Mauern aus Sand bestehen aus Sandsäcken, die dem Flussdeich helfen sollen, das gefährliche jährliche Hochwasser zu bannen. Wie alle aus dem Dorf hilft auch Marko, ein sportlicher, hilfsbereiter Automechaniker, beim Schleppen und Stapeln. Die Zukunft dieses beliebten jungen Mannes scheint in geordnete Bahnen zu führen, mit attraktiver Freundin, sicherer Ausbildung, eingebettet in Dorfgemeinschaft und Familie – bis sein Kindheitsfreund Slaven plötzlich aus Berlin heimkehrt, weil er seinen Vater beerdigen muss. …',
    },
    'Ich Verstehe Ihren Unmut': {
        img: 'ichversteheihrenunmut.webp',
        tickets: 'https://booking.cinetixx.de/frontend/#/movie/2278359999/3460838287',
        by: 'Ein Film von Kilian Armando Friedrich',
        credits: 'DE 2026, 93 Min., Deutsch, Kroatisch, Bosnisch, Türkisch OmU',
        text: 'Objektleiterin – hört sich gut an, bedeutet aber in einer Branche, in der die Beschäftigten für harte Arbeit zu schlechten Zeiten mit wenig Anerkennung einen Lohn im unteren Lohnsektor bekommen, nur mehr Verantwortung für kaum mehr Geld. Heike ist zertifizierte Objektleiterin in der Reinigungsbranche, derzeit zuständig für eine Einkaufsmall, einen Kindergarten, ein Seniorenheim und eine Baustelle. …',
    },
};
