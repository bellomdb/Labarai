export const people = [
    {
        name: "Aminu Kano",
        role: "Politician & Reformer",
        slug: "aminu-kano",
        gender: "male",
        born: "1920",
        died: "April 17, 1983",
        origin: "Kano, Nigeria",
        bio: `<p><strong>Aminu Kano</strong> (1920–1983) was a Nigerian politician, teacher, and poet...</p>`,
        quote: "Nigeria will know no peace until the son of a nobody can become a somebody without knowing anybody.",
        timeline: [
            { year: "1920", event: "Born in Kano" },
            { year: "1950", event: "Founded NEPU (Northern Elements Progressive Union)" },
            { year: "1983", event: "Died in Kano" }
        ]
    },
    {
        name: "Queen Amina",
        role: "Warrior Queen of Zazzau",
        slug: "queen-amina",
        gender: "female",
        born: "1533",
        died: "1610",
        origin: "Zazzau (Zaria), Nigeria",
        bio: `<p><strong>Queen Amina</strong> (also Aminatu) was a Hausa Muslim warrior queen of the city-state Zazzau...</p>`,
        quote: "I am Queen Amina, a woman as capable as a man.",
        timeline: [
            { year: "1533", event: "Born in Zazzau" },
            { year: "1576", event: "Became Queen of Zazzau" }
        ]
    },
    {
        name: "Usman dan Fodio",
        role: "Scholar & Leader",
        slug: "usman-dan-fodio",
        gender: "male",
        born: "1754",
        died: "1817",
        origin: "Gobir, Nigeria",
        bio: `<p><strong>Usman dan Fodio</strong> was a religious teacher, writer and Islamic promoter...</p>`,
        quote: "Conscience is an open wound; only the truth can heal it.",
        timeline: [
            { year: "1754", event: "Born in Maratta" },
            { year: "1804", event: "Started the Jihad" }
        ]
    },
    {
        name: "Mamman Shata",
        role: "Legendary Musician",
        slug: "mamman-shata",
        gender: "male",
        born: "1923",
        died: "1999",
        origin: "Katsina, Nigeria",
        bio: `<p><strong>Mamman Shata</strong> was a Nigerian singer and one of the most famous Hausa griots...</p>`,
        quote: "I sing for the common man, for the royals, and for the history of our people.",
        timeline: [
            { year: "1923", event: "Born in Musawa" },
            { year: "1999", event: "Died in Kano" }
        ]
    },
    {
        name: "Sir Ahmadu Bello",
        role: "Sardauna of Sokoto",
        slug: "ahmadu-bello",
        gender: "male",
        born: "1910",
        died: "1966",
        origin: "Rabah, Sokoto",
        bio: "<p><strong>Sir Ahmadu Bello</strong> was a Nigerian politician who was the first and only Premier of the Northern Nigeria region.</p>",
        quote: "Here in Northern Nigeria we have people of many different races, tribes and religions who are knit together to common history, common interest and common outlook.",
        timeline: []
    },
    {
        name: "Ali Nuhu",
        role: "Actor & Director",
        slug: "ali-nuhu",
        gender: "male",
        born: "1974",
        died: "Present",
        origin: "Maiduguri, Nigeria",
        bio: "<p><strong>Ali Nuhu</strong> is a Nigerian actor and director known as the King of Kannywood.</p>",
        quote: "Consistency is key.",
        timeline: []
    }
];

export const places = [
    {
        name: "Ancient Kano City Walls",
        title: "Kano City Walls",
        slug: "kano-walls",
        location: "Kano State, Nigeria",
        established: "1095-1134 AD",
        significance: "UNESCO World Heritage Tentative List",
        category: "Historical Site",
        excerpt: "The ancient defensive walls of the old city of Kano.",
        publishedAt: new Date().toISOString(),
        imageUrl: null,
        description: `
            <p class="lead">The Ancient Kano City Walls (Badala) were built to protect the inhabitants of the ancient city of Kano. They are a testament to the architectural prowess and military strategy of the Hausa Kingdom.</p>
            <h3>Construction</h3>
            <p>The construction of the walls began during the reign of Sarki Gijimasu (1095-1134) and was completed in the middle of the 14th century during the reign of Zamnagawa.</p>
            <h3>Structure</h3>
            <p>The walls originally covered an area of 24 kilometers and had 15 gates (Kofofi), each with a specific name and historical significance.</p>
        `,
        facts: [
            { label: "Length", value: "24 km (Original)" },
            { label: "Height", value: "30-50 ft" },
            { label: "Gates", value: "15 Historic Gates" }
        ]
    },
    {
        name: "Gobirau Minaret",
        title: "Gobirau Minaret",
        slug: "gobirau-minaret",
        location: "Katsina State",
        established: "c. 1348",
        significance: "Symbol of Islamic Scholarship",
        category: "Monument",
        excerpt: "A 15-meter minaret located in the center of the city of Katsina.",
        publishedAt: new Date().toISOString(),
        imageUrl: null,
        description: "The 15-meter minaret is all that remains of the mosque constructed during the reign of Sarkin Katsina Muhammadu Korau...",
        facts: []
    },
    {
        name: "Zuma Rock",
        title: "Zuma Rock",
        slug: "zuma-rock",
        location: "Niger State",
        established: "Natural Formation",
        significance: "National Symbol",
        category: "Natural Wonder",
        excerpt: "A large natural monolith, an igneous intrusion composed of gabbro and granodiorite.",
        publishedAt: new Date().toISOString(),
        imageUrl: null,
        description: "The monolith with a human face...",
        facts: []
    }
];
