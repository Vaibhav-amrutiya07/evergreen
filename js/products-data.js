/* =========================================================
   EVERGREEN — Product data (single source of truth)
   ---------------------------------------------------------
   product-detail.html holds the DESIGN (markup + <template>s).
   This file holds only the DATA. To edit a product, change it
   here — the page fills itself from this list.

   Content source: Evergreen Electrical Services company profile.
   Icons: Font Awesome 6 (free, "fa-solid" set) — use the name only.

   Fields
     id        URL key  → product-detail.html?product=<id>
     code      short code shown in badges
     name      display name
     fullName  long name
     image     product photo
     tagline   one-line summary (cards, banner)
     intro     short description (from the profile)
     ratings   enclosure ratings, if stated in the profile
     features  [{ title, note?, icon }]
     benefits  [{ title, note? }]
     question  the "need help selecting?" line from the profile
     faqs      [{ q, a }]   (answers use profile facts only)
   ========================================================= */
window.EG_PRODUCTS = [
  {
    id: 'apfc', code: 'APFC', name: 'APFC Panel', fullName: 'Automatic Power Factor Correction Panel',
    image: 'assets/images/products/apfc.jpg',
    tagline: 'Automatic power factor correction that cuts electricity costs and avoids utility penalties.',
    intro: 'An APFC panel automatically regulates and maintains the power factor in electrical systems by controlling the reactive power. This improves energy efficiency, reduces electricity costs and prevents penalties from utility companies.',
    ratings: [],
    features: [
      { title: 'Automatic Power Factor Correction', icon: 'gauge-high' },
      { title: 'Stepwise Capacitor Switching', icon: 'stairs' },
      { title: 'High-Quality Capacitors', icon: 'car-battery' },
      { title: 'Overvoltage & Overcurrent Protection', icon: 'shield-halved' },
      { title: 'Detuned Reactors', note: 'Optional', icon: 'wave-square' },
      { title: 'User-Friendly Interface', icon: 'display' },
      { title: 'Energy Savings & Cost Reduction', icon: 'piggy-bank' },
      { title: 'Customizable & Scalable Design', icon: 'sliders' }
    ],
    benefits: [
      { title: 'Avoids Penalty Charges' },
      { title: 'Enhances Equipment Lifespan' },
      { title: 'Improves Voltage Stability' },
      { title: 'Reduces Power Losses' },
      { title: 'Increases System Efficiency' }
    ],
    question: 'Would you like help in selecting the right APFC panel based on your load and power factor correction needs?',
    faqs: [
      { q: 'What does an APFC panel do?', a: 'It automatically regulates and maintains the power factor of your electrical system by controlling reactive power — improving energy efficiency, reducing electricity costs and preventing penalties from the utility.' },
      { q: 'How does the panel correct power factor?', a: 'Through stepwise capacitor switching: high-quality capacitor steps are switched in and out automatically to keep the power factor corrected.' },
      { q: 'Are detuned reactors included?', a: 'Detuned reactors are available as an option. Our engineers will advise whether your installation needs them.' },
      { q: 'Can the panel be sized for my load?', a: 'Yes. Every APFC panel is customizable and scalable. Share your load and power factor correction needs and we will help you select the right panel.' }
    ]
  },
  {
    id: 'pcc', code: 'PCC', name: 'PCC Panel', fullName: 'Power Control Center Panel',
    image: 'assets/images/products/pcc.jpg',
    tagline: 'Centralised, heavy-duty distribution for high-capacity industrial and commercial power.',
    intro: 'A PCC panel is a centralised electrical distribution panel used for controlling and managing power supply in industrial and commercial applications. It is designed to handle high-capacity power distribution and ensures the smooth operation of electrical systems.',
    ratings: [],
    features: [
      { title: 'Heavy-Duty Construction', icon: 'industry' },
      { title: 'High Short-Circuit Strength', icon: 'bolt' },
      { title: 'Modular & Customized Design', icon: 'cubes' },
      { title: 'Multiple Incoming & Outgoing Feeders', icon: 'right-left' },
      { title: 'Intelligent Monitoring & Control', icon: 'microchip' },
      { title: 'Busbar System with High Conductivity', icon: 'grip-lines' },
      { title: 'Protection & Safety Features', note: 'Overload, short-circuit, earth fault and under/over voltage protection', icon: 'shield-halved' },
      { title: 'Customizable & Scalable Design', icon: 'sliders' },
      { title: 'Power Factor & Energy Management', icon: 'gauge-high' },
      { title: 'Metering & Monitoring', icon: 'chart-line' }
    ],
    benefits: [
      { title: 'Efficient Power Distribution' },
      { title: 'Enhanced Safety' },
      { title: 'Longer Equipment Life' },
      { title: 'Energy Efficiency' },
      { title: 'Remote Monitoring', note: 'Optional' }
    ],
    question: 'Would you like assistance in selecting the right PCC panel based on your power requirements?',
    faqs: [
      { q: 'Where is a PCC panel used?', a: 'In industrial and commercial applications that need centralised control and management of the power supply, especially for high-capacity power distribution.' },
      { q: 'What protection does it include?', a: 'Overload, short-circuit, earth fault and under/over voltage protection, on a heavy-duty construction with high short-circuit strength.' },
      { q: 'Can it have several incoming and outgoing feeders?', a: 'Yes. PCC panels support multiple incoming and outgoing feeders, in a modular design customised to your site.' },
      { q: 'Is remote monitoring available?', a: 'Yes, as an option — alongside intelligent monitoring and control, metering, and power factor & energy management.' }
    ]
  },
  {
    id: 'mcc', code: 'MCC', name: 'MCC Panel', fullName: 'Motor Control Center Panel',
    image: 'assets/images/products/mcc.jpg',
    tagline: 'Control and protection for every motor — DOL, Star-Delta and VFD starters.',
    intro: 'An MCC panel is a centralised electrical panel designed to control and protect electric motors in industrial and commercial applications. These panels help in efficient motor operation, reducing downtime and ensuring system safety.',
    ratings: ['IP42', 'IP54', 'IP65'],
    features: [
      { title: 'Modular & Compact Design', icon: 'cubes' },
      { title: 'Multiple Motor Control Units', icon: 'gears' },
      { title: 'DOL, Star-Delta & VFD Starters', icon: 'play' },
      { title: 'Microprocessor / PLC-Based Control', note: 'Optional', icon: 'microchip' },
      { title: 'Short Circuit & Overload Protection', icon: 'shield-halved' },
      { title: 'High-Quality Busbar System', icon: 'grip-lines' },
      { title: 'Remote Monitoring & Control', icon: 'tower-broadcast' },
      { title: 'User-Friendly Interface', note: 'LED indicators, digital meters and HMI display for monitoring', icon: 'display' },
      { title: 'Energy Efficiency', icon: 'leaf' },
      { title: 'IP & NEMA Rated Enclosures', note: 'Available in IP42, IP54, IP65', icon: 'box' },
      { title: 'Customizable & Scalable Design', icon: 'sliders' }
    ],
    benefits: [
      { title: 'Efficient Motor Control' },
      { title: 'Reduced Downtime' },
      { title: 'Enhanced Safety' },
      { title: 'Better Energy Management' },
      { title: 'Customizable Solutions' }
    ],
    question: 'Would you like assistance in choosing the right MCC panel for your motors and load requirements?',
    faqs: [
      { q: 'Which motor starters can the MCC panel include?', a: 'DOL, Star-Delta and VFD starters, across multiple motor control units in one modular, compact panel.' },
      { q: 'Can the panel be PLC controlled?', a: 'Yes — microprocessor or PLC-based control is available as an option, along with remote monitoring and control.' },
      { q: 'Which enclosure ratings are available?', a: 'IP & NEMA rated enclosures, available in IP42, IP54 and IP65.' },
      { q: 'How do operators monitor the motors?', a: 'Through a user-friendly interface with LED indicators, digital meters and an HMI display.' }
    ]
  },
  {
    id: 'pdb', code: 'PDB', name: 'PDB Panel', fullName: 'Power Distribution Board Panel',
    image: 'assets/images/products/pdb.jpg',
    tagline: 'Safe, efficient power distribution from the main supply to every circuit.',
    intro: 'A PDB panel is a crucial component in electrical distribution systems, designed to efficiently distribute power from the main supply to various circuits while ensuring protection and control. These panels are widely used in industrial, commercial and residential applications to manage electrical loads safely and effectively.',
    ratings: ['IP42', 'IP54', 'IP65'],
    features: [
      { title: 'Robust & Modular Construction', note: 'CRCA or HRCA sheet', icon: 'cubes' },
      { title: 'Efficient Power Distribution', icon: 'sitemap' },
      { title: 'High-Quality Busbar System', icon: 'grip-lines' },
      { title: 'Short-Circuit & Overload Protection', icon: 'shield-halved' },
      { title: 'Multiple Incoming & Outgoing Feeders', icon: 'right-left' },
      { title: 'Digital Metering & Monitoring', icon: 'chart-line' },
      { title: 'IP & NEMA Rated Enclosures', note: 'Available in IP42, IP54 and IP65', icon: 'box' },
      { title: 'Customizable & Scalable Design', icon: 'sliders' },
      { title: 'Energy Efficiency & Load Management', icon: 'leaf' },
      { title: 'Remote Monitoring', note: 'Optional', icon: 'tower-broadcast' }
    ],
    benefits: [
      { title: 'Reliable Power Management' },
      { title: 'Improved Electrical Safety' },
      { title: 'Minimizes Power Losses' },
      { title: 'Easy Maintenance & Troubleshooting' },
      { title: 'Supports Expansion & Upgrades' }
    ],
    question: 'Would you like help in selecting the best PDB panel for your power distribution needs?',
    faqs: [
      { q: 'What is the PDB panel built from?', a: 'A robust, modular construction in CRCA or HRCA sheet.' },
      { q: 'Which enclosure ratings are available?', a: 'IP & NEMA rated enclosures, available in IP42, IP54 and IP65.' },
      { q: 'Can the board grow with my facility?', a: 'Yes. The design is customizable and scalable, and supports expansion and upgrades.' },
      { q: 'Where are PDB panels used?', a: 'Across industrial, commercial and residential applications, wherever electrical loads need to be managed safely and effectively.' }
    ]
  },
  {
    id: 'plc', code: 'PLC', name: 'PLC Panel', fullName: 'Programmable Logic Controller Panel',
    image: 'assets/images/products/plc.jpg',
    tagline: 'Automation panels with SCADA and HMI integration for reliable process control.',
    intro: 'A PLC panel is an advanced control system designed to automate industrial processes using programmable logic controllers. These panels are widely used in industrial automation, ensuring efficient, reliable and safe operation of machines and processes.',
    ratings: [],
    features: [
      { title: 'High-Performance PLC Controllers', icon: 'microchip' },
      { title: 'Customized Automation Solutions', icon: 'robot' },
      { title: 'SCADA & HMI Integration', icon: 'display' },
      { title: 'Modular & Scalable Design', icon: 'cubes' },
      { title: 'Multiple Communication Protocols', icon: 'network-wired' },
      { title: 'Digital & Analog I/O Modules', icon: 'plug' },
      { title: 'Remote Monitoring & Control', icon: 'tower-broadcast' },
      { title: 'High Electrical Protection', icon: 'shield-halved' },
      { title: 'User-Friendly Interface', note: 'Touchscreen HMI with alarms, logs and status indicators', icon: 'hand-pointer' }
    ],
    benefits: [
      { title: 'Increases Production Efficiency' },
      { title: 'Minimizes Downtime' },
      { title: 'Flexible & Scalable' },
      { title: 'Improves Safety & Reliability' },
      { title: 'Enhances Process Control' }
    ],
    question: 'Would you like assistance in choosing the right PLC panel for your automation project?',
    faqs: [
      { q: 'Can the PLC panel connect to SCADA and HMI?', a: 'Yes. SCADA & HMI integration is a standard part of our PLC panels, with multiple communication protocols supported.' },
      { q: 'What does the operator interface look like?', a: 'A touchscreen HMI with alarms, logs and status indicators.' },
      { q: 'Which I/O can it handle?', a: 'Digital and analog I/O modules, in a modular and scalable design.' },
      { q: 'Is the automation built for my process?', a: 'Yes — we deliver customized automation solutions designed around your machines and processes.' }
    ]
  },
  {
    id: 'hvac', code: 'HVAC', name: 'HVAC Panel', fullName: 'Heating, Ventilation & Air Conditioning Panel',
    image: 'assets/images/products/hvac.jpg',
    tagline: 'Control, monitoring and optimisation for heating, ventilation and air conditioning.',
    intro: 'An HVAC panel is designed to control, monitor and optimize HVAC systems in industrial, commercial and residential buildings. These panels ensure efficient energy management, temperature regulation and automation of HVAC operations to enhance comfort and reduce operational costs.',
    ratings: ['IP42', 'IP54', 'IP55', 'IP65'],
    features: [
      { title: 'Advanced HVAC Control System', icon: 'fan' },
      { title: 'Supports VFD & Soft Starters', note: 'For smooth motor control', icon: 'wave-square' },
      { title: 'Energy-Efficient Operation', icon: 'leaf' },
      { title: 'Smart Sensors & Monitoring', note: 'For real-time adjustments', icon: 'temperature-half' },
      { title: 'Multiple Protection Features', note: 'Includes overload and short circuit', icon: 'shield-halved' },
      { title: 'User-Friendly HMI Display', note: 'Touchscreen HMI, if required', icon: 'display' },
      { title: 'PLC & BMS/SCADA Integration', note: 'Supports Modbus, BACnet and Ethernet for remote control and automation', icon: 'network-wired' },
      { title: 'Customizable & Modular Design', note: 'Industry-specific designs', icon: 'cubes' },
      { title: 'IP & NEMA Rated Enclosures', note: 'Available in IP42, IP54, IP55 and IP65', icon: 'box' }
    ],
    benefits: [
      { title: 'Improves HVAC System Efficiency' },
      { title: 'Reduces Maintenance & Downtime', note: 'Ensures smooth HVAC operations' },
      { title: 'Enhances Indoor Air Quality' },
      { title: 'Supports Smart Automation', note: 'Works with BMS & IoT for remote monitoring and control' },
      { title: 'Extends Equipment Life' }
    ],
    question: 'Would you like assistance in selecting the right HVAC panel for your project’s specific requirements?',
    faqs: [
      { q: 'Can the HVAC panel connect to our BMS?', a: 'Yes. It supports PLC & BMS/SCADA integration over Modbus, BACnet and Ethernet for remote control and automation.' },
      { q: 'How are fan and pump motors controlled?', a: 'The panel supports VFDs and soft starters for smooth motor control.' },
      { q: 'Which enclosure ratings are available?', a: 'IP & NEMA rated enclosures, available in IP42, IP54, IP55 and IP65.' },
      { q: 'Does it include a touchscreen?', a: 'A user-friendly touchscreen HMI display can be added if required.' }
    ]
  },
  {
    id: 'vfd', code: 'VFD', name: 'VFD Panel', fullName: 'Variable Frequency Drive Panel',
    image: 'assets/images/products/vfd.jpg',
    tagline: 'Precise motor speed and torque control for lower energy use and less wear.',
    intro: 'A VFD panel is designed to control motor speed and torque by varying the frequency and voltage supplied to an electric motor. These panels are widely used in industries to enhance energy efficiency, improve process control and reduce mechanical stress on equipment.',
    ratings: ['IP42', 'IP54', 'IP55', 'IP65'],
    features: [
      { title: 'High-Performance VFDs', note: 'Supports top brands like Siemens, ABB, Allen-Bradley, Schneider, Danfoss, Mitsubishi, Delta, etc.', icon: 'award' },
      { title: 'Precise Speed Control', icon: 'gauge' },
      { title: 'Energy Efficiency', icon: 'leaf' },
      { title: 'Soft Start & Stop Function', icon: 'power-off' },
      { title: 'Multiple Communication Protocols', icon: 'network-wired' },
      { title: 'User-Friendly Interface', icon: 'display' },
      { title: 'Advanced Motor Protection', icon: 'shield-halved' },
      { title: 'Remote Monitoring & Control', icon: 'tower-broadcast' },
      { title: 'Customizable & Scalable Design', icon: 'sliders' },
      { title: 'IP & NEMA Rated Enclosures', note: 'Available in IP42, IP54, IP55 and IP65 for different environmental conditions', icon: 'box' }
    ],
    benefits: [
      { title: 'Improves Motor Lifespan' },
      { title: 'Reduces Energy Costs' },
      { title: 'Minimizes Mechanical Stress' },
      { title: 'Environmentally Friendly' }
    ],
    question: 'Would you like assistance in selecting the best VFD panel based on your motor and application requirements?',
    faqs: [
      { q: 'Which drive brands do you work with?', a: 'Top brands like Siemens, ABB, Allen-Bradley, Schneider, Danfoss, Mitsubishi, Delta and others.' },
      { q: 'How does a VFD panel save energy?', a: 'By varying the frequency and voltage supplied to the motor, it runs the motor at the speed and torque the process needs — improving energy efficiency and reducing energy costs.' },
      { q: 'Does it reduce wear on equipment?', a: 'Yes. Soft start & stop and precise speed control minimise mechanical stress and improve motor lifespan.' },
      { q: 'Which enclosure ratings are available?', a: 'IP & NEMA rated enclosures in IP42, IP54, IP55 and IP65, for different environmental conditions.' }
    ]
  },
  {
    id: 'busduct', code: 'LT', name: 'LT Busduct System', fullName: 'Low Tension Bus Duct System',
    image: 'assets/images/products/busduct.jpg',
    tagline: 'A compact, energy-efficient alternative to cable-based LT distribution.',
    intro: 'An LT Busduct System is an efficient and safe method for distributing electrical power in industrial, commercial and residential facilities. Designed for low-voltage (LT) power transmission, busducts provide a compact, flexible and energy-efficient alternative to traditional cable-based distribution systems.',
    ratings: [],
    features: [
      { title: 'High Conductivity Busbars', icon: 'grip-lines' },
      { title: 'Compact & Modular Design', icon: 'cubes' },
      { title: 'High Short-Circuit Strength', icon: 'bolt' },
      { title: 'Fire-Resistant & Insulated', icon: 'fire-extinguisher' },
      { title: 'Reduced Power Losses', icon: 'arrow-trend-down' },
      { title: 'Efficient Heat Dissipation', icon: 'temperature-low' },
      { title: 'Supports Tap-Off Units', icon: 'code-branch' },
      { title: 'Customizable & Industry-Specific Designs', note: 'Available in various sizes, ratings and configurations', icon: 'sliders' }
    ],
    benefits: [
      { title: 'Improved Power Efficiency' },
      { title: 'Space-Saving Solution' },
      { title: 'Easy Installation & Maintenance' },
      { title: 'Enhanced Safety & Fire Protection' },
      { title: 'Scalability for Future Expansion' }
    ],
    question: 'Would you like assistance in selecting the ideal LT Busduct System for your project’s power distribution needs?',
    faqs: [
      { q: 'Why choose a busduct instead of cables?', a: 'Busducts are a compact, flexible and energy-efficient alternative to traditional cable-based distribution for low-voltage power.' },
      { q: 'Can I take power off along the run?', a: 'Yes. The system supports tap-off units.' },
      { q: 'How safe is the busduct?', a: 'It is fire-resistant and insulated, with high short-circuit strength and efficient heat dissipation.' },
      { q: 'Which sizes are available?', a: 'Designs are customizable and industry-specific — available in various sizes, ratings and configurations.' }
    ]
  }
];

/* Shown under every product's FAQs (from "What We Do" in the profile) */
window.EG_COMMON_FAQS = [
  { q: 'Do you also service and maintain existing panels?', a: 'Yes. We provide comprehensive servicing and maintenance for all types of electrical control and power panels — troubleshooting, repairs and preventive maintenance.' },
  { q: 'Do you handle installation and commissioning?', a: 'Yes. Our team handles the entire lifecycle of your electrical project — from conceptualization and design to installation and commissioning.' }
];
