/* ==========================================================================
   INSIDE THE CLOUD: the self-playing walkthrough of real photos. Content only, no logic.
   Edit text here, then run:  node data-centers/prerender.mjs
   Each chapter is a list of beats. A beat = a caption shown for `d` seconds over a real photo:
     photo: an id from PHOTOS · focus: [u, v, zoom] the part of the photo to centre (u across, v down, 0..1)
     plabels: [[text, [u, v]], …] labels pinned to the photo · cue: a small flat diagram (diagrams.js) for ideas
     a camera can't see · stat: [value, label, sourceId] · p0/p1: diagram progress range.
   Every number here comes from the sources listed in SOURCES. Photos: Wikimedia Commons, credited in PHOTOS.
   ========================================================================== */

/* Sources, as listed in the original magazine. `u` is given where the source has a stable public page. */
export const SOURCES = [
  { id: 'iea', t: 'IEA, Energy and AI (2025): 415 TWh in 2024, ~1.5% of world electricity, ~945 TWh in 2030 (base case)', u: 'https://www.iea.org/reports/energy-and-ai' },
  { id: 'uptime', t: 'Uptime Institute, Global Data Center Survey 2025 (average PUE ~1.54) and Annual Outage Analysis 2025 (power the top cause of serious outages, 54%)' },
  { id: 'google', t: 'Google, Data center efficiency: fleet PUE 1.09 (2024)', u: 'https://datacenters.google/efficiency' },
  { id: 'gemini', t: 'Google, "Measuring the environmental impact of AI inference" (Aug 2025): 0.24 Wh and 0.26 ml of water per median Gemini text prompt' },
  { id: 'msft', t: 'Microsoft, Measuring energy and water efficiency: WUE 0.30 L/kWh (FY24); Microsoft Cloud blog (Dec 2024): zero-water cooling design, pilots in 2026', u: 'https://datacenters.microsoft.com/sustainability/efficiency/' },
  { id: 'lbnl', t: 'Lawrence Berkeley National Laboratory, 2024 United States Data Center Energy Usage Report: US average on-site WUE ≈ 0.36 L/kWh (2023); Meta-reported WUE ≈ 0.18 L/kWh (2023)' },
  { id: 'nvidia', t: 'NVIDIA DGX B300 user guide (~14.5 kW per 8-GPU system); Supermicro GB300 NVL72 datasheet (132–140 kW per rack, 72 GPUs, liquid-cooled)' },
  { id: 'npci', t: 'NPCI UPI product statistics: 21.63 billion transactions in December 2025' },
  { id: 'nrdc', t: 'NRDC, Data Center Efficiency Assessment (2014): server utilization 12–18% on-premises vs ~65% cloud (as cited by AWS)' },
  { id: 'tier', t: 'Uptime Institute Tier Standard: Topology; 12-hour minimum on-site fuel' },
  { id: 'ashrae', t: 'ASHRAE TC 9.9 thermal guidelines: 18–27 °C recommended inlet air' },
  { id: 'nfpa', t: 'NFPA 2001: clean-agent discharge within ~10 s' },
  { id: 'lto', t: 'LTO Program: LTO-10 cartridges, up to 40 TB native' },
  { id: 'anthropic', t: "Anthropic and partner announcements on Claude's compute (AWS Trainium, Google TPUs, NVIDIA GPUs)" },
  { id: 'physics', t: 'Physics: latent heat of water (≈2.26 MJ/kg, so ~0.63 kWh of heat per litre evaporated); speed of light in fibre (~200,000 km/s); heat capacity of air and water' }
];

const b = (text, x = {}) => ({ d: 8.5, text, ...x });

export const CHAPTERS = [
  { id: "ch1", title: "What is a data center?", sub: "The cloud has an address",
    beats: [
      b("You pay ₹20 for a cup of tea with UPI. Before the speaker says “payment received”, two banks have checked, agreed and saved your payment.", { photo: "coins", d: 9 }),
      b("That happened not in your phone or the shop, but in big buildings full of computers, maybe hundreds of kilometres away: data centers.", { d: 7, photo: "dalles", focus: [0.5,0.55,1.05] }),
      b("A data center is a factory for information. It runs day and night, doing three jobs with data: store, move and compute.", { photo: "cern-hall", cue: "smc" }),
      b("No phone could do this alone: YouTube receives far more new video every minute than one could hold. So we share giant, always-on computers, “the cloud”.", { photo: "cern-building", focus: [0.5,0.45,1], d: 8.5 }),
      b("The cloud isn’t in the sky. It’s in a warehouse with very good air conditioning.", { photo: "towers", focus: [0.5,0.4,1.1], plabels: [["Rooftop cooling fans",[0.45,0.35]]] }),
      b("They come in every size: a server closet, a company data center, a shared colocation building, and the hyperscale campuses of the biggest cloud companies.", { photo: "campus-aerial", d: 9, cue: "sizes" }),
      b("Every one of the 21.63 billion UPI payments made in December 2025 ran through data centers like this.", { photo: "wmf-racks", stat: ["21.63 billion","UPI payments in one month (Dec 2025)","npci"] }),
      b("ENIAC, one of the first big computers (1945), filled about 167 m² and used around 150 kW. A phone today is millions of times faster.", { photo: "eniac", d: 6.5 })
    ]
  },
  { id: "ch2", title: "The guided tour", sub: "A football field of humming boxes",
    beats: [
      b("Step inside. The hall is bigger than a football field: loud, bright, chilly, and almost empty of people.", { photo: "bluegene-hall", d: 8 }),
      b("Most of the building is for what computers need: power, cooling, network and security.", { photo: "crah", focus: [0.5,0.6,1], d: 10, cue: "zones" }),
      b("Servers slide into racks: steel cabinets about 2 m tall and 60 cm wide. One rack unit, 1U, is 4.45 cm high; a standard rack has 42.", { d: 7.5, photo: "blue-racks", focus: [0.5,0.5,1.1], plabels: [["One rack: about 2 m tall",[0.5,0.3]]] }),
      b("Storage trades speed for cost: RAM is your desk, an SSD a filing cabinet that opens instantly, a hard disk a big warehouse, and tape a deep archive.", { photo: "library", d: 8.5, cue: "storage" }),
      b("One LTO-10 tape cartridge holds up to 40 TB and can sit safely for decades.", { photo: "tape", cue: "storage", p0: 0.9, stat: ["40 TB","on one LTO-10 tape cartridge","lto"] }),
      b("Drives fail every day, so data is kept on several drives (RAID), several servers and often another building. A broken drive is swapped, and the copies rebuild.", { photo: "rack-servers", focus: [0.5,0.4,1.2], d: 8.5, cue: "copies" }),
      b("Every rack has a switch. In a spine-and-leaf network, every leaf connects to every spine: any server is a few hops away, and one spine can fail safely.", { photo: "switches", focus: [0.45,0.5,1.05], plabels: [["A switch: the rack’s post office",[0.5,0.55]]], d: 8, cue: "spineleaf" }),
      b("Servers talk to each other far more than to you. Cisco once estimated about 70% of traffic never leaves the building: “east-west” traffic.", { d: 7, photo: "cabling", cue: "eastwest", stat: ["~70%","of data center traffic stays inside (Cisco estimate)"] })
    ]
  },
  { id: "ch3", title: "Meet the servers", sub: "Computers that never sleep",
    beats: [
      b("A server is any computer whose job is to serve: it waits for requests, like “show me this video” or “save this payment”, and answers them.", { photo: "wmf-servers", d: 8 }),
      b("Three shapes: the rack server, a flat “pizza box” 1U or 2U thick; the blade, thin computers sharing one chassis; and the tower, for small offices.", { photo: "blade", d: 8.5 }),
      b("Open the lid: a CPU (the brain), RAM, drives, fans and heatsinks, two power supplies so one can fail safely, and a network card.", { photo: "inside-server", focus: [0.55,0.45,1.1], plabels: [["Fans",[0.5,0.45]],["Memory (RAM)",[0.56,0.3]],["Power supply",[0.57,0.16]],["Drive",[0.87,0.57]]], d: 8.5 }),
      b("Servers are also named for their job: web and app servers answer and think, database servers keep exact records, storage servers are mostly drives.", { photo: "web-servers", d: 7.5 }),
      b("Edge servers sit close to people, at phone towers and inside internet providers. Mainframes handle huge numbers of critical transactions, like card payments, with almost no downtime.", { photo: "mast", d: 9 }),
      b("AI servers do the heavy maths, built around 8 GPUs. NVIDIA’s DGX B300 is rated at about 14.5 kW: as much as 20 to 30 normal servers.", { photo: "h100s", plabels: [["GPUs under their heatsinks",[0.5,0.45]]], stat: ["~14.5 kW","one 8-GPU AI server (NVIDIA DGX B300)","nvidia"] }),
      b("AI is mostly multiplying huge grids of numbers. A CPU is a few brilliant chefs; a GPU is a stadium crowd, thousands doing tiny jobs at once.", { photo: "tsubame-node", focus: [0.5,0.5,1.1], d: 8.5, cue: "crowd" }),
      b("One NVIDIA GB300 NVL72 rack links 72 GPUs, draws about 132–140 kW and is cooled by liquid flowing through every tray.", { d: 8, photo: "ai-rack", stat: ["72 GPUs","in one liquid-cooled rack, ~132–140 kW","nvidia"] })
    ]
  },
  { id: "ch4", title: "The journey of a request", sub: "0.2 seconds, a thousand kilometres",
    beats: [
      b("Press Enter. First, DNS, the internet’s phone book, turns a name like shop.example.com into an IP address.", { d: 7, photo: "catalog", cue: "req", p0: 0, p1: 0.14 }),
      b("Routers pass your packets hop by hop, over underground and undersea fibre, to the data center’s meet-me room (Issue 06 follows them).", { photo: "fibre", cue: "req", p0: 0.14, p1: 0.46 }),
      b("A firewall checks every packet and blocks anything suspicious. A load balancer, like traffic police, picks a server that isn’t busy.", { photo: "atc", cue: "req", p0: 0.46, p1: 0.6 }),
      b("The web server works out what you need, the app server does the thinking (prices, stock, your cart), and the database hands back stored facts.", { d: 8, photo: "web-servers", focus: [0.5,0.5,1.3], cue: "req", p0: 0.6, p1: 0.82 }),
      b("The answer races back the same way. A normal page takes about a tenth of a second or two.", { d: 8, photo: "cabling", focus: [0.4,0.5,1.2], cue: "req", p0: 0.82, p1: 1 }),
      b("Mumbai to Singapore and back is about 8,000 km of cable. At about 200,000 km per second, light needs at least 40 ms, so distance matters.", { photo: "cable-samples", plabels: [["Glass fibres at the core",[0.13,0.06]]], d: 7, stat: ["≥ 40 ms","Mumbai ↔ Singapore round trip, light alone","physics"] }),
      b("A website looks things up. A chatbot works things out: a model on GPU servers writes the answer one token at a time (Issue 07).", { photo: "tsubame-node", d: 7.5, cue: "chat" }),
      b("Google measured a median Gemini text question at about 0.24 Wh of energy and 0.26 ml of cooling water: roughly five drops.", { photo: "reservoir", cue: "chat", stat: ["0.24 Wh · 0.26 ml","median Gemini text prompt (Google, Aug 2025)","gemini"] })
    ]
  },
  { id: "ch5", title: "Power", sub: "Never, ever switch off",
    beats: [
      b("A data center’s power has one rule: the servers must never notice a problem. So power arrives by more than one road, with a backup for the backup.", { photo: "substation", d: 8.5 }),
      b("Electricity steps down on its way in: grid → substation → transformer → switchgear → UPS → PDU → the rack’s power strip → each server’s power supply.", { photo: "switchgear", d: 10.5, cue: "power" }),
      b("Every server has two power supplies, on paths A and B, each with its own switchgear, UPS and PDUs. Either can carry the full load: this is 2N.", { photo: "ups-row", focus: [0.5,0.5,1.1], d: 8.5, cue: "ab" }),
      b("The UPS keeps its batteries permanently connected, so a grid failure causes no gap. They are only a bridge: usually 5 to 10 minutes at full load.", { d: 8, photo: "batteries", plabels: [["Batteries, always connected",[0.5,0.5]]] }),
      b("Now watch a power cut. The grid fails, and in the same instant the UPS batteries carry every server.", { photo: "batteries", focus: [0.6,0.5,1.3], d: 9, cue: "cut", p0: 0, p1: 0.4 }),
      b("About 10 seconds later the diesel generators have started and settled, and the automatic transfer switch moves the load onto them.", { photo: "gen-row", d: 9, cue: "cut", p0: 0.4, p1: 0.75 }),
      b("The Uptime Institute’s design standard asks for at least 12 hours of generator fuel on site. When the grid returns, the load moves back.", { photo: "gen-row", focus: [0.6,0.5,1.15], d: 7.5, cue: "cut", p0: 0.75, p1: 1, stat: ["12 h","minimum fuel on site (Uptime Institute Tier Standard)","tier"] }),
      b("Power is the No. 1 cause of big outages: 54% of operators blamed it for their most recent serious one.", { d: 7, photo: "batteries", focus: [0.4,0.5,1.15], stat: ["54%","of serious outages were power problems (Uptime Institute 2025)","uptime"] }),
      b("A large AI campus can need hundreds of megawatts, as much as a city. A big enough grid connection is often the slowest part of building one.", { photo: "power-lines", d: 8.5 })
    ]
  },
  { id: "ch6", title: "Cooling", sub: "A room full of hair-dryers",
    beats: [
      b("Almost every watt a server uses turns into heat. ASHRAE, the industry guide, recommends inlet air of about 18–27 °C: chilly for a person, comfy for a computer.", { photo: "cold-aisle", focus: [0.5,0.6,1], cue: "air", stat: ["18–27 °C","recommended server inlet air (ASHRAE)","ashrae"] }),
      b("Racks face front to front across a cold aisle and back to back across a hot aisle. Doors and a roof (containment) stop the air mixing.", { photo: "cold-aisle", focus: [0.5,0.45,1.25], plabels: [["Cold aisle",[0.5,0.75]]], d: 7.5, cue: "air" }),
      b("In many halls the floor is raised about half a metre. Cooling units (CRAHs) push cold air underneath, and it rises through tiles in the cold aisle.", { photo: "crah", plabels: [["Perforated floor tiles",[0.6,0.8]],["Cooling units",[0.4,0.45]]], d: 9.5, cue: "air" }),
      b("The CRAHs cool the hot air over coils of cold water. A chiller takes the heat out of the water, and cooling towers release it outside.", { photo: "chiller", d: 9, cue: "heatout" }),
      b("Cooling towers evaporate a little water to carry away a lot of heat: about 0.63 kWh for every litre.", { d: 6, photo: "towers", stat: ["0.63 kWh","of heat carried away per litre evaporated","physics"] }),
      b("Water efficiency is WUE: litres per kWh of IT energy, lower is better. Meta ≈ 0.18 (2023), Microsoft 0.30 (FY24), US average 0.36 (2023).", { photo: "reservoir", focus: [0.5,0.5,1.15], d: 8.5, stat: ["0.18 · 0.30 · 0.36","L/kWh: Meta · Microsoft · US average","lbnl"] }),
      b("Water carries about 3,500 times more heat than the same volume of air. So AI racks put cold plates on chips, or sink servers in fluid.", { photo: "tpu-board", plabels: [["Cold plates on the chips",[0.42,0.38]],["Liquid pipes",[0.6,0.58]]], d: 6.5, stat: ["~3,500×","heat carried by water vs the same volume of air","physics"] }),
      b("Microsoft says its 2024 zero-water design, a closed liquid loop with no evaporation, saves over 125 million litres a year per site. First pilots are due in 2026.", { photo: "pipes", focus: [0.5,0.5,1.2], d: 8.5, stat: ["125 million L","of water saved per site each year (Microsoft)","msft"] })
    ]
  },
  { id: "ch7", title: "Security, fire and monitoring", sub: "Harder to enter than an airport",
    beats: [
      b("Security works like an onion, layer after layer. First a fence, a guarded gate and cameras.", { photo: "cage" }),
      b("Then a mantrap that lets one person through at a time, and badges and fingerprints for every room, even for staff.", { d: 7, photo: "cage", focus: [0.5,0.5,1.2] }),
      b("In shared buildings, each customer’s racks sit in a locked cage. Old drives are wiped, then crushed or shredded on site, so no data leaves.", { d: 7.5, photo: "cage" }),
      b("Fire is fought with gas, not water. VESDA pipes sip the air nonstop and can smell an overheating cable long before anyone sees smoke.", { photo: "fire-gas", d: 8 }),
      b("A second detector confirms. Alarms warn people out, doors close, and clean-agent gas floods the room in about 10 seconds, with no mess.", { photo: "fire-gas", d: 7.5, stat: ["~10 s","clean-agent gas discharge (NFPA 2001)","nfpa"] }),
      b("Thousands of sensors report temperatures, power, leaks and doors every few seconds to DCIM software and the NOC’s screens, watched 24 hours a day.", { photo: "code", d: 7.5 })
    ]
  },
  { id: "ch8", title: "Redundancy, uptime and tiers", sub: "A spare for everything",
    beats: [
      b("99.9% sounds perfect, but it allows almost 9 hours of downtime a year. Everything breaks eventually, so a spare is kept ready.", { d: 7, photo: "pitstop", stat: ["99.9%","≈ 9 hours of downtime a year"] }),
      b("N: exactly what you need. The hall needs 4 cooling units and has 4. If one fails, it runs short.", { d: 8, photo: "crah", focus: [0.4,0.5,1.1], cue: "red" }),
      b("N+1: one spare. Any one unit can fail, or be taken out for service, and everything stays cool.", { photo: "crah", focus: [0.6,0.5,1.1], cue: "red" }),
      b("2N: a full second copy, sides A and B, each able to carry everything. 2N+1 adds a spare on top, where failure is not an option.", { photo: "ups-row", d: 9, cue: "red" }),
      b("Uptime is counted in nines. 99.9% allows about 8.8 hours of downtime a year, 99.99% about 53 minutes, and 99.999% about 5 minutes.", { photo: "blue-racks", d: 7.5, cue: "nines" }),
      b("The Uptime Institute’s Tiers I to IV: basic (≈ 28.8 h down a year), spare parts (≈ 22 h), fix-it-while-running (≈ 1.6 h), fault tolerant (≈ 26 minutes).", { photo: "bluegene-hall", focus: [0.5,0.5,1.15], d: 9.5, cue: "tiers" }),
      b("The biggest single point of failure is often the building itself. So banks and clouds run a second site far away, ready after a flood, fire or blackout.", { photo: "campus-aerial", focus: [0.5,0.5,1.2], d: 7.5, cue: "dr" })
    ]
  },
  { id: "ch9", title: "Virtualization and the cloud", sub: "One machine, many tenants",
    beats: [
      b("Years ago, companies ran one app per server. A 2014 NRDC study found typical servers busy only 12–18% of the time: a bus with two passengers.", { d: 7.5, photo: "rack-servers", cue: "virt", stat: ["12–18%","typical company server utilization (NRDC 2014)","nrdc"] }),
      b("A hypervisor splits one physical server into many virtual machines, each acting like a whole computer: a big house turned into flats.", { d: 8, photo: "wmf-servers", focus: [0.5,0.5,1.2], cue: "virt" }),
      b("Containers are lighter: they share one operating system and start in seconds. Kubernetes is the dispatcher that places them and restarts any that crash.", { photo: "containers", d: 9, cue: "virt" }),
      b("Rent those slices over the internet, by the minute, and you have the cloud. Its servers were typically busy about 65% of the time.", { photo: "cern-hall", focus: [0.5,0.55,1.15], cue: "virt", stat: ["~65%","typical cloud server utilization (NRDC 2014, cited by AWS)","nrdc"] }),
      b("Clouds group data centers into regions, each with several availability zones: separate buildings with their own power, cooling and network, tens of kilometres apart.", { photo: "dalles", d: 10, cue: "globe" })
    ]
  },
  { id: "ch10", title: "Real life, traced", sub: "Follow what you do through the building",
    beats: [
      b("Every “cloud” thing you do is a short trip through a real building, costing a little electricity and water. Here are a few.", { photo: "wmf-racks", focus: [0.5,0.5,1.15], d: 6.5 }),
      b("Streaming video leans on edge caches near you, which send most of the bytes, and on huge storage halls holding the library.", { d: 8, photo: "fisheye-rack", cue: "trace" }),
      b("A UPI payment leans on databases, logs and redundancy: banks, NPCI and backup sites all running 24/7.", { photo: "coins", cue: "trace" }),
      b("A chatbot, or a Claude Code session, thinks on racks of AI chips, round trip after round trip, while the coding tools run on your laptop.", { d: 8, photo: "ai-rack", cue: "trace" }),
      b("A Spark job on Databricks starts virtual machines, reads object storage, and shuffles data between its workers.", { d: 7, photo: "tsubame-node", focus: [0.5,0.5,1.2], cue: "trace" }),
      b("Anthropic has said it runs Claude on several kinds of AI chips across more than one cloud: AWS Trainium, Google TPUs and NVIDIA GPUs.", { photo: "tpu-board", focus: [0.5,0.5,1.15], d: 9, cue: "trace" })
    ]
  },
  { id: "ch11", title: "Energy, water and the planet", sub: "Every watt, every drop",
    beats: [
      b("In 2024, data centers used about 415 TWh of electricity: around 1.5% of the world’s total.", { photo: "power-lines", focus: [0.5,0.5,1.15], stat: ["415 TWh","data center electricity in 2024, ~1.5% of the world’s (IEA)","iea"] }),
      b("PUE = total power ÷ power used by the IT equipment; 1.0 is perfect. The world average is about 1.54; Google reports 1.09 (2024).", { photo: "crah", focus: [0.5,0.5,1.2], d: 9, cue: "pue", stat: ["1.54 → 1.09","PUE: world average vs Google’s fleet","uptime"] }),
      b("Big operators sign long contracts with new wind and solar farms. Google aims to run on carbon-free energy every hour of every day by 2030.", { photo: "power-lines", d: 9 }),
      b("Waste heat can be reused: in Nordic cities, data centers feed district heating networks that warm whole neighbourhoods.", { photo: "district-heat", d: 6.5 }),
      b("The full water footprint: water evaporated on site, at power stations, and the ultra-pure water used to make the chips. So location matters.", { photo: "wafer", d: 8 }),
      b("The IEA’s base case has data centers using about 945 TWh in 2030, more than double 2024. The most efficient watt is the one you never use.", { photo: "dalles", focus: [0.5,0.5,1.2], d: 9, stat: ["~945 TWh","data center electricity in 2030 (IEA base case)","iea"] })
    ]
  },
  { id: "ch12", title: "Planning, building and running", sub: "Years before the first server",
    beats: [
      b("Where a data center goes decides almost everything else: its cost, speed, safety, and how much water and carbon it uses.", { d: 6, photo: "blueprint", cue: "site", p0: 0, p1: 0.2 }),
      b("Planners check power (often a wait of years), fibre routes, water, flood and earthquake risk, climate, and distance to users: about 1 ms per 100 km each way.", { photo: "campus-aerial", d: 9, cue: "site", p0: 0.2, p1: 1 }),
      b("Then it’s built: land and power first, then design and permits, the shell, and the fit-out with transformers, UPS, generators and chillers.", { photo: "gen-row", d: 11, cue: "build" }),
      b("Commissioning: “load banks”, heaters that pretend to be servers, run everything at full power, and engineers cut the grid to prove the backups work.", { photo: "loadbank", d: 8.5 }),
      b("Go live: servers arrive at the loading dock and are unboxed, racked, cabled and switched on, one hall at a time.", { photo: "technician", d: 9 }),
      b("A small team runs it 24/7: shift handovers, walk-arounds, drive swaps, generator tests, planned maintenance and night alarms, all on checklists, like flying a plane.", { photo: "pilots", d: 10.5, cue: "day" })
    ]
  },
  { id: "ch13", title: "Journey’s end", sub: "Now you’ve been inside",
    beats: [
      b("Next time a video starts instantly, a payment beeps or an AI answers in seconds, you’ll know the building that made it happen.", { photo: "cern-hall", focus: [0.5,0.5,1.1], d: 9 }),
      b("Power, cooling, network, security and spares: all so the servers never notice anything going wrong.", { photo: "blue-racks", focus: [0.5,0.5,1.15], d: 9 })
    ]
  }
];

/* Short recaps for the text version (from the original magazine). */
export const RECAPS = {
  ch1: ["A data center is a building full of servers that store, move and compute data.", "“The cloud” is computers in someone else’s data center, from a cupboard to a hyperscale campus."],
  ch2: ["Most of the space supports the computers. Servers sit in 42U racks, and data always has extra copies.", "Spine-leaf switching keeps every server a few hops away."],
  ch3: ["Servers come in three shapes (rack, blade, tower) and are named for their job.", "AI servers pack 8 GPUs and use about 14.5 kW; AI racks need liquid cooling."],
  ch4: ["DNS finds the address; then firewall → load balancer → web → app → database, and back.", "AI answers are generated token by token on GPUs."],
  ch5: ["Two independent paths, A and B, feed every server.", "The UPS bridges the gap instantly; generators take over in about 10 seconds."],
  ch6: ["Heat moves from servers → CRAH → chilled water → chiller → cooling tower.", "Towers evaporate water; closed loops and dry coolers save it but can cost energy."],
  ch7: ["Security is layered: fence, guards, mantraps, biometrics, cages.", "Fires are caught early and put out with gas; a control room watches 24/7."],
  ch8: ["Redundancy means a spare is ready before anything fails: N, N+1, 2N, 2N+1.", "Each extra “nine” cuts yearly downtime by ten; Tiers I–IV rate the design."],
  ch9: ["A hypervisor slices one server into many virtual machines; the cloud rents them by the minute.", "Regions and availability zones keep apps close to users and safe from local failures."],
  ch10: ["Every online activity is a short trip through real buildings.", "GPU-heavy activities cost the most energy and cooling water."],
  ch11: ["PUE measures energy overhead; the best sites reach about 1.1. WUE measures on-site water.", "Clean power, heat reuse and busier servers make data centers greener."],
  ch12: ["Sites are chosen for power, fibre, water, safety, climate and closeness to users.", "Everything is tested at full load before going live."],
  ch13: ["You have followed a data center from the outside fence to the inside of a server, and back out to the planet."]
};

/* Real photos, all from Wikimedia Commons under the free licences shown; resized for the web, with 240 px thumbnails.
   fit: 'contain' shows the whole photo (tall ones) over a blurred copy; 'cover' fills the screen. */
export const PHOTOS = [
  {"id":"coins","file":"photos/coins.jpg","thumb":"photos/thumbs/coins.jpg","w":1400,"h":1050,"title":"Coins: every payment is a small piece of data","alt":"A pile of coins on a table","fit":"cover","author":"Роман Рябенко","licence":"CC0","licUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","url":"https://commons.wikimedia.org/wiki/File:A_pile_of_Ukrainian_currency_coins.jpg"},
  {"id":"dalles","file":"photos/dalles.jpg","thumb":"photos/thumbs/dalles.jpg","w":1400,"h":887,"title":"A large data center campus (The Dalles, Oregon)","alt":"Long low data-center buildings in a dry valley, with hills behind","fit":"cover","author":"Tony Webster from Minneapolis, Minnesota, United States","licence":"CC BY 2.0","licUrl":"https://creativecommons.org/licenses/by/2.0","url":"https://commons.wikimedia.org/wiki/File:Google_Datacenter_-_The_Dalles,_Oregon_(17832143871).jpg"},
  {"id":"cern-hall","file":"photos/cern-hall.jpg","thumb":"photos/thumbs/cern-hall.jpg","w":1280,"h":853,"title":"A server hall at CERN, Geneva","alt":"Rows of server cabinets in a big, brightly lit hall","fit":"cover","author":"Florian Hirzinger - www.fh-ap.com","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:CERN_Server_03.jpg"},
  {"id":"cern-building","file":"photos/cern-building.jpg","thumb":"photos/thumbs/cern-building.jpg","w":1280,"h":960,"title":"CERN’s data centre building","alt":"The outside of a large data-centre building with air vents, seen from below","fit":"cover","author":"Unnerving duck","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:CERN_data_centre.jpg"},
  {"id":"towers","file":"photos/towers.jpg","thumb":"photos/thumbs/towers.jpg","w":1280,"h":960,"title":"Cooling towers on a data center (Mesa, Arizona)","alt":"Rows of cooling-tower fans on a data-center roof","fit":"cover","author":"Rsparks3","licence":"CC0","licUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","url":"https://commons.wikimedia.org/wiki/File:Data_center_cooling_tower.jpg"},
  {"id":"campus-aerial","file":"photos/campus-aerial.jpg","thumb":"photos/thumbs/campus-aerial.jpg","w":1280,"h":647,"title":"A data center campus from the air (Mayes County, Oklahoma)","alt":"Aerial view of large data-center buildings surrounded by farmland","fit":"cover","author":"Xpda","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Google_Mayes_County_P0004974a.jpg"},
  {"id":"wmf-racks","file":"photos/wmf-racks.jpg","thumb":"photos/thumbs/wmf-racks.jpg","w":1400,"h":933,"title":"Server racks at the Wikimedia Foundation","alt":"Tall black racks packed with servers, their front lights glowing","fit":"cover","author":"Victor Grigas","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_35.jpg"},
  {"id":"eniac","file":"photos/eniac.jpg","thumb":"photos/thumbs/eniac.jpg","w":1340,"h":1024,"title":"ENIAC, one of the first big computers (1940s)","alt":"A black-and-white photo of two programmers at the tall panels of the ENIAC computer, which fills a long room","fit":"cover","author":"U.S. Army (photographer unknown)","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:Glen_Beck_and_Betty_Snyder_program_the_ENIAC_in_building_328_at_the_Ballistic_Research_Laboratory.jpg"},
  {"id":"bluegene-hall","file":"photos/bluegene-hall.jpg","thumb":"photos/thumbs/bluegene-hall.jpg","w":1400,"h":928,"title":"A supercomputer hall (IBM Blue Gene/P, Argonne)","alt":"Rows of black supercomputer cabinets in a white hall","fit":"cover","author":"Argonne National Laboratory","licence":"CC BY-SA 2.0","licUrl":"https://creativecommons.org/licenses/by-sa/2.0","url":"https://commons.wikimedia.org/wiki/File:IBM_Blue_Gene_P_supercomputer.jpg"},
  {"id":"crah","file":"photos/crah.jpg","thumb":"photos/thumbs/crah.jpg","w":1400,"h":1050,"title":"Cooling units on a raised floor","alt":"A row of grey cooling cabinets standing on a raised floor with vent tiles","fit":"cover","author":"Robert.Harker","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:CRAC_Cabinets_2.jpg"},
  {"id":"blue-racks","file":"photos/blue-racks.jpg","thumb":"photos/thumbs/blue-racks.jpg","w":1400,"h":930,"title":"Racks full of servers","alt":"Rows of servers in tall racks, lit blue","fit":"cover","author":"BalticServers.com","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:BalticServers_data_center.jpg"},
  {"id":"library","file":"photos/library.jpg","thumb":"photos/thumbs/library.jpg","w":1400,"h":934,"title":"The Library of Congress reading room","alt":"A grand circular reading room with desks and arched windows","fit":"cover","author":"Carol M. Highsmith","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:LOC_Main_Reading_Room_Highsmith.jpg"},
  {"id":"tape","file":"photos/tape.jpg","thumb":"photos/thumbs/tape.jpg","w":1079,"h":1400,"title":"A magnetic tape library, decades ago (US Department of Agriculture)","alt":"A black-and-white photo of a narrow aisle between shelves packed with reels of magnetic tape","fit":"contain","author":"U.S. Department of Agriculture","licence":"CC BY 2.0","licUrl":"https://creativecommons.org/licenses/by/2.0","url":"https://commons.wikimedia.org/wiki/File:Magnetic_tape_library_at_USDA.jpg"},
  {"id":"rack-servers","file":"photos/rack-servers.jpg","thumb":"photos/thumbs/rack-servers.jpg","w":1280,"h":1219,"title":"Rack servers (Wikimedia Foundation)","alt":"Rack servers stacked from floor to ceiling","fit":"contain","author":"Victor Grigas","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_08.jpg"},
  {"id":"switches","file":"photos/switches.jpg","thumb":"photos/thumbs/switches.jpg","w":1280,"h":851,"title":"Network switches and their cables","alt":"Grey and blue network cables plugged into the ports of network switches","fit":"cover","author":"ShakataGaNai","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Network_switches.jpg"},
  {"id":"cabling","file":"photos/cabling.jpg","thumb":"photos/thumbs/cabling.jpg","w":1280,"h":853,"title":"Network cabling in a data center","alt":"Blue and green network cables plugged into rows of servers","fit":"cover","author":"Victor Grigas","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_24.jpg"},
  {"id":"wmf-servers","file":"photos/wmf-servers.jpg","thumb":"photos/thumbs/wmf-servers.jpg","w":1400,"h":596,"title":"Rows of servers (Wikimedia Foundation)","alt":"Close-up of stacked rack servers seen along an aisle","fit":"cover","author":"Victor Grigas","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_13.jpg"},
  {"id":"blade","file":"photos/blade.jpg","thumb":"photos/thumbs/blade.jpg","w":1280,"h":1089,"title":"A blade chassis: thin servers sharing one box","alt":"A blade chassis filled with slim vertical server blades","fit":"contain","author":"Redline","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:HP_c7000-1.jpg"},
  {"id":"inside-server","file":"photos/inside-server.jpg","thumb":"photos/thumbs/inside-server.jpg","w":1280,"h":853,"title":"Inside a 1U server, lid off","alt":"A thin rack server with its lid removed: fans, heatsinks, memory and drives","fit":"cover","author":"Rodzilla at English Wikipedia","licence":"CC BY 2.5","licUrl":"https://creativecommons.org/licenses/by/2.5","url":"https://commons.wikimedia.org/wiki/File:Inside_and_Rear_of_Webserver.jpg"},
  {"id":"web-servers","file":"photos/web-servers.jpg","thumb":"photos/thumbs/web-servers.jpg","w":1280,"h":853,"title":"Web and application servers (Wikimedia Foundation)","alt":"A tall stack of rack servers with blue status lights","fit":"cover","author":"Victor Grigas","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_17.jpg"},
  {"id":"mast","file":"photos/mast.jpg","thumb":"photos/thumbs/mast.jpg","w":1280,"h":960,"title":"A mobile phone mast","alt":"A tall mobile phone mast with antennas, behind a green fence with equipment cabinets","fit":"contain","author":"Diacius","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Mobile_phone_mast.jpg"},
  {"id":"h100s","file":"photos/h100s.jpg","thumb":"photos/thumbs/h100s.jpg","w":1280,"h":961,"title":"Four GPUs inside a server node (TSUBAME 4.0)","alt":"Four GPU modules under heatsinks inside an open server","fit":"cover","author":"Fukumoto","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:TSUBAME4.0_P5160984.jpg"},
  {"id":"tsubame-node","file":"photos/tsubame-node.jpg","thumb":"photos/thumbs/tsubame-node.jpg","w":1280,"h":961,"title":"A supercomputer node (TSUBAME 4.0)","alt":"A computing node in a clear case on a display stand","fit":"cover","author":"Fukumoto","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:TSUBAME4.0_P5160989.jpg"},
  {"id":"ai-rack","file":"photos/ai-rack.jpg","thumb":"photos/thumbs/ai-rack.jpg","w":487,"h":1400,"title":"A rack-scale AI system (NVIDIA GB200 NVL72)","alt":"A tall cabinet filled with stacked GPU compute trays","fit":"contain","author":"Pokiiri","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Nvidia_DGX_GB200.jpg"},
  {"id":"catalog","file":"photos/catalog.jpg","thumb":"photos/thumbs/catalog.jpg","w":1280,"h":853,"title":"A library card catalogue: an index for finding things","alt":"A wooden drawer full of library index cards","fit":"cover","author":"Michael Holley Swtpc6800","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:Copyright_Card_Catalog_Drawer.jpg"},
  {"id":"fibre","file":"photos/fibre.jpg","thumb":"photos/thumbs/fibre.jpg","w":1400,"h":877,"title":"Optical fibre carrying light","alt":"A coil of optical fibre glowing red where light enters and leaves","fit":"cover","author":"Hustvedt","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Fiber_optic_illuminated.jpg"},
  {"id":"atc","file":"photos/atc.jpg","thumb":"photos/thumbs/atc.jpg","w":1400,"h":931,"title":"Air traffic control: directing traffic","alt":"A controller at radar screens, directing aircraft","fit":"cover","author":"Senior Airman John Wright","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:Lajes_Field_Air_Traffic_Control.jpg"},
  {"id":"cable-samples","file":"photos/cable-samples.jpg","thumb":"photos/thumbs/cable-samples.jpg","w":1280,"h":857,"title":"Real undersea cable samples, heavy armour to lightweight","alt":"Four cut sections of undersea telecom cable, from double-armoured to lightweight","fit":"cover","author":"Lonnie Hagadorn","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Submarine_Optical_Cables.jpg"},
  {"id":"reservoir","file":"photos/reservoir.jpg","thumb":"photos/thumbs/reservoir.jpg","w":1400,"h":933,"title":"A reservoir (Lemon Reservoir, Colorado)","alt":"A long dark-blue reservoir between forested hills, seen from the air","fit":"cover","author":"Radomianin","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Lemon_Reservoir,_Colorado.jpg"},
  {"id":"substation","file":"photos/substation.jpg","thumb":"photos/thumbs/substation.jpg","w":1050,"h":1400,"title":"A substation transformer (Liverpool)","alt":"A large grey transformer with cooling fins at an electrical substation, under a blue sky","fit":"contain","author":"Rept0n1x","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Electrical_substation_transformer,_Love_Lane,_Liverpool.JPG"},
  {"id":"switchgear","file":"photos/switchgear.jpg","thumb":"photos/thumbs/switchgear.jpg","w":1050,"h":1400,"title":"Medium-voltage switchgear cabinets","alt":"A row of grey medium-voltage switchgear cabinets with dials and switches","fit":"contain","author":"Zen 38","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Medium_voltage_panel.jpg"},
  {"id":"ups-row","file":"photos/ups-row.jpg","thumb":"photos/thumbs/ups-row.jpg","w":1400,"h":1050,"title":"A row of UPS cabinets","alt":"A row of tall white power cabinets along a corridor","fit":"cover","author":"Robert.Harker","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:EPS_6000_Row_B.jpg"},
  {"id":"batteries","file":"photos/batteries.jpg","thumb":"photos/thumbs/batteries.jpg","w":1280,"h":1277,"title":"UPS batteries in a data center","alt":"Long rows of backup batteries on metal shelves","fit":"cover","author":"Jelson25","licence":"CC BY 3.0","licUrl":"https://creativecommons.org/licenses/by/3.0","url":"https://commons.wikimedia.org/wiki/File:Datacenter_Backup_Batteries.jpg"},
  {"id":"gen-row","file":"photos/gen-row.jpg","thumb":"photos/thumbs/gen-row.jpg","w":1280,"h":720,"title":"Generators at a nearly finished data center","alt":"A row of generator containers beside a data-center building under construction","fit":"cover","author":"Lapalmauz","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Una_batteria_di_grossi_generatori_alimentati_a_gasolio_in_un_Data_Center_in_via_di_ultimazione.jpg"},
  {"id":"power-lines","file":"photos/power-lines.jpg","thumb":"photos/thumbs/power-lines.jpg","w":1400,"h":676,"title":"Wind turbines and power lines, East Sussex","alt":"High-voltage power lines on pylons crossing fields, with wind turbines behind","fit":"cover","author":"Diliff","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Wind_Turbines_and_Power_Lines,_East_Sussex,_England_-_April_2009.jpg"},
  {"id":"cold-aisle","file":"photos/cold-aisle.jpg","thumb":"photos/thumbs/cold-aisle.jpg","w":1050,"h":1400,"title":"A cold aisle between two rows of racks","alt":"A long aisle between two rows of black server cabinets, with perforated floor tiles","fit":"contain","author":"Robert.Harker","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Cabinet_Asile.jpg"},
  {"id":"chiller","file":"photos/chiller.jpg","thumb":"photos/thumbs/chiller.jpg","w":1376,"h":917,"title":"A big plant room with pumps and pipes (NASA Glenn Research Center)","alt":"Engineers in hi-vis jackets in a large plant room with huge teal pumps and pipework","fit":"cover","author":"NASA/GRC/Jef Janis","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:GRC-2023-C-11335.jpg"},
  {"id":"tpu-board","file":"photos/tpu-board.jpg","thumb":"photos/thumbs/tpu-board.jpg","w":1280,"h":913,"title":"A liquid-cooled AI chip board (Google TPU v3)","alt":"A circuit board with four chips under copper cold plates joined by liquid pipes","fit":"cover","author":"Zinskauf","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Tensor_Processing_Unit_3.0.jpg"},
  {"id":"pipes","file":"photos/pipes.jpg","thumb":"photos/thumbs/pipes.jpg","w":1400,"h":933,"title":"Pipework in an industrial plant room","alt":"A fisheye view of pipes and valves in a plant room","fit":"cover","author":"Eric Jusino from Denver, CO, USA","licence":"CC BY 2.0","licUrl":"https://creativecommons.org/licenses/by/2.0","url":"https://commons.wikimedia.org/wiki/File:Gates_Rubber,_interior_pipelines.jpg"},
  {"id":"cage","file":"photos/cage.jpg","thumb":"photos/thumbs/cage.jpg","w":1400,"h":932,"title":"A locked customer cage","alt":"Server racks behind a locked mesh cage in a colocation hall","fit":"cover","author":"Virtuo Doc","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Cage_Quelle_EMC_HostCo_GmbH.jpg"},
  {"id":"fire-gas","file":"photos/fire-gas.jpg","thumb":"photos/thumbs/fire-gas.jpg","w":1280,"h":960,"title":"A gas fire-suppression discharge","alt":"A server room filling with mist as fire-suppression gas is released","fit":"cover","author":"Keith4048","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:COMPUTER_ROOM_DISCHARGE.JPG"},
  {"id":"code","file":"photos/code.jpg","thumb":"photos/thumbs/code.jpg","w":1280,"h":853,"title":"Code on a screen: software watching the machines","alt":"Lines of program code on a computer monitor","fit":"cover","author":"Markus Spiske markusspiske","licence":"CC0","licUrl":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","url":"https://commons.wikimedia.org/wiki/File:Code_on_computer_monitor_(Unsplash).jpg"},
  {"id":"pitstop","file":"photos/pitstop.jpg","thumb":"photos/thumbs/pitstop.jpg","w":1400,"h":749,"title":"A Formula One wheel gun: spares changed in seconds","alt":"A red pneumatic wheel gun used in Formula One pit stops","fit":"cover","author":"Rich Jones from United Kingdom","licence":"CC BY 2.0","licUrl":"https://creativecommons.org/licenses/by/2.0","url":"https://commons.wikimedia.org/wiki/File:Formula_One_Wheel_Gun.jpg"},
  {"id":"containers","file":"photos/containers.jpg","thumb":"photos/thumbs/containers.jpg","w":1400,"h":1050,"title":"Container cranes: goods packed into standard boxes","alt":"Red container cranes at a port, with stacks of shipping containers","fit":"cover","author":"Calistemon","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Container_cranes_in_Fremantle_Harbour,_July_2023_01.jpg"},
  {"id":"fisheye-rack","file":"photos/fisheye-rack.jpg","thumb":"photos/thumbs/fisheye-rack.jpg","w":1400,"h":933,"title":"Inside a computing rack (Ifremer’s Datarmor centre)","alt":"A fisheye view into a rack of servers with green lights and blue cables","fit":"cover","author":"Gregory Rocher / Ifremer","licence":"CC BY 4.0","licUrl":"https://creativecommons.org/licenses/by/4.0","url":"https://commons.wikimedia.org/wiki/File:Le_Centre_Datarmor,_les_coulisses_(Ifremer_00957-106840_-_54954).jpg"},
  {"id":"district-heat","file":"photos/district-heat.jpg","thumb":"photos/thumbs/district-heat.jpg","w":1280,"h":960,"title":"District heating pipes being laid (Jyväskylä, Finland)","alt":"Two big insulated pipes in a trench, part of a district heating network","fit":"cover","author":"Antti Leppänen","licence":"CC BY-SA 3.0","licUrl":"https://creativecommons.org/licenses/by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:District_heating_pipes_in_Jyv%C3%A4skyl%C3%A4.jpg"},
  {"id":"wafer","file":"photos/wafer.jpg","thumb":"photos/thumbs/wafer.jpg","w":1400,"h":932,"title":"A silicon wafer full of chips","alt":"A shiny silicon wafer covered in a grid of chips, reflecting rainbow colours","fit":"cover","author":"Enrique Jiménez","licence":"CC BY-SA 2.0","licUrl":"https://creativecommons.org/licenses/by-sa/2.0","url":"https://commons.wikimedia.org/wiki/File:Silicon_Wafer_20190210.jpg"},
  {"id":"blueprint","file":"photos/blueprint.jpg","thumb":"photos/thumbs/blueprint.jpg","w":1400,"h":1063,"title":"A blueprint: every building starts as a plan","alt":"An old architectural drawing of a house","fit":"contain","author":"Alice Trythall Washburn","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:Blueprint_of_elevation_by_Alice_Trythall_Washburn.jpg"},
  {"id":"loadbank","file":"photos/loadbank.jpg","thumb":"photos/thumbs/loadbank.jpg","w":1280,"h":960,"title":"A load bank testing a generator","alt":"An air-cooled load bank: a metal box of heaters connected by thick cables","fit":"cover","author":"Wtshymanski","licence":"CC BY-SA 4.0","licUrl":"https://creativecommons.org/licenses/by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Air_cooled_load_bank.jpg"},
  {"id":"technician","file":"photos/technician.jpg","thumb":"photos/thumbs/technician.jpg","w":1280,"h":834,"title":"A technician at work on network equipment","alt":"A technician in a blue shirt working on equipment in a rack","fit":"cover","author":"Bill Branson (Photographer)","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:Network_server_and_technician.jpg"},
  {"id":"pilots","file":"photos/pilots.jpg","thumb":"photos/thumbs/pilots.jpg","w":1400,"h":927,"title":"Pilots working through a checklist","alt":"Two pilots in a cockpit at night, lit by instrument panels","fit":"cover","author":"U.S. Air Force photo/Staff Sgt. Chris Willis","licence":"Public domain","licUrl":"","url":"https://commons.wikimedia.org/wiki/File:120316-F-LR266-986_C-130J_Hercules_Cockpit_Ramstein_Air_Base_2012.jpg"}
];
