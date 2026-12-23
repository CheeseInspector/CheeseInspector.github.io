// Portfolio text in source order. Line wraps are handled by the layout.
const portfolio = {
 name: "Luka Cepuran",
 intro: ["Biomedical Engineering Undergraduate", "at the University of Waterloo"],
 contact: [
  ["lcepuran@uwaterloo.ca","mailto:lcepuran@uwaterloo.ca"],
  ["linkedin.com/in/luka-cepuran/","https://www.linkedin.com/in/luka-cepuran/"]
 ],
 about: "About Me",
 bio: "I am a biomedical engineering undergraduate student at the University of Waterloo, graduating in 2028. I am starting my MASc in mechanical engineering through Waterloo's accelerated masters program, with an expected graduation in 2029. I have professional experience in biomedical design, research, automation, additive manufacturing, and rapid prototyping. I am especially fascinated by work surrounding medical devices, surgical implants, and biotech. I am an active member of the Engineering Society at UWaterloo, serving on the board of directors and acting as the Commissioner of Athletics for several terms. Outside of academics, I enjoy staying active through sports, watching hockey, and completing/creating crosswords.",
 projectHeading: "Projects",
 discStudy: {
  "year": 2026,
  "title": "Finite Element Modeling of a Cervical Disc Replacement",
  "description": "I used nTop and Abaqus to develop a finite element model of an additively manufactured, compliant titanium cervical disc replacement. I compared simulation results with benchtop measurements to investigate how mesh type, element type, and simulation conditions affected accuracy. I validated the model under pure compression and evaluated how adding a polymer to the titanium implant through volumetric additive manufacturing affected its mechanical behaviour. I presented my methods and findings at the 2026 MMEGA Symposium and won the Best Oral Presentation Award."
},
 golfEvent: {
  "year": 2026,
  "title": "Inaugural Engineering Society Charity Golf Tournament",
  "description": "As Athletics Commissioner, I founded and organized the Engineering Society’s first charity golf tournament. This was a passion project of mine, and I spent countless hours reaching out to sponsors, booking the course, selling raffle and tournament tickets in person, and coordinating with The Food Bank of Waterloo Region. We secured over $500 in corporate prize sponsorships and raised just under $1,000 for the Food Bank. A big thank you to Athletics Director Vincent Forte-Perri for helping me bring the tournament to life. I hope to make it even bigger and better next year!"
},
 projects: [
  [2025,"Spinal Disc Surgical Implants","Biomedical Engineering s.r.o.","I designed over ten novel artificial intervertebral disc replacements using a combination of Autodesk and Materialise programs. These designs featured a variety of different mechanisms to restore motion to the affected region, taking into account MDR regulation and biomechanics. I manufactured prototypes with titanium components using a DMLS printer and plastics through FDM printers. Based on the results of the feedback from these prototypes, I created models of final designs for the continuation of this work in the future. To close the project, I drafted a patent application for the design, which is currently pending."],
  [2025,"Skull & Nerve Surgical Model","Biomedical Engineering s.r.o.","I segmented CT scans of the skull in several positions, using these images to create a 3D model of the skull and an internal nerve. Creating an initial model, I improved geometry and design based on surgeons' feedback, leaving the final model with precise geometry. I fabricated the final model using liquid UV resin printers and hand tools for finishing. The final model has multiple components connected by magnets and pins for easy replacement of areas impacted by the surgical training it is used for."],
  [2025,"EMG Controlled Prosthetic","University of Waterloo","In a team of three, we developed a multi-functional prosthetic hand and wrist that can grip, control, and position a soldering iron with motor inputs being driven solely by forearm EMG signals. The device was able to successfully solder a resistor to a PCB, and we received a near-perfect grade on the term project. My main focus on this device was the mechanical design, starting with developing a fully articulating assembly in Fusion. I fabricated the model using plastic, acrylic, and hardened steel through FDM printing, laser cutting, machining, and milling. I also aided in the EMG signal processing and circuitry of this design."],
 ],
 article: "https://uwaterloo.ca/biomedical-engineering/news/building-solder-man",
 professional: "Professional",
 graduation: "Expected Graduation: June 2028",
 awards: [
  ["Janet Law-Yip Memorial Award",2026],
  ["Natural Sciences and Engineering Research Council of Canada Undergraduate Student Research Award (NSERC USRA)",2026],
  ["Mechanical and Mechatronics Engineering Graduate Association Best Oral Presentation (MMEGA)",2026],
  ["University of Waterloo President’s Research Award",2026],
  ["University of Waterloo President’s International Experience Award",2025],
  ["University of Waterloo President’s Scholarship of Distinction",2024]
 ],
 roles: [
  [
    "Research Assistant",
    "University of Waterloo · Orthopedic Biomechanics Lab, Waterloo, Canada",
    "May 2026 – Present",
    [
      "Developed an FEA workflow in nTop and Abaqus to simulate multiaxial loading of bare titanium and VAM-overprinted cervical spine implants",
      "Investigated image pre- and post-processing methods for µCT imaging of stained and unstained cervical discs, and reconstructed porcine and cadaveric bone & disc µCT scans using 3D Slicer",
      "Designed and fabricated spinal fixtures for cadaveric 6-DOF spine testing and a µCT-compatible loading mechanism using Autodesk Fusion, machining, and SLA printing"
    ]
  ],
  [
    "Junior Researcher",
    "Biomedical Engineering s.r.o., Košice, Slovakia",
    "September 2025 – December 2025",
    [
      "Designed 10+ articulating artificial intervertebral cervical disc models based on current academic and internal research, utilizing several programs such as Materialise Magics & 3-matic, and Autodesk Netfabb & Fusion",
      "Developed final models based on prototype feedback and results, drafted a patent application for the most promising design, and aided in the implementation of my designs as the basis for a multinational three-year project",
      "Designed and fabricated a multi-material surgical model of a skull by segmenting CT scans and converting them to a 3D model, using surgical feedback to make iterative changes, and delivered a final model for facial nerve surgery training",
      "Manufactured surgical implants, prototypes, and surgical models from Ti-6Al-4V, UV resin, and various plastics through DMLS, SLA, SLS, and FDM"
    ]
  ],
  [
    "Biomedical Engineering Intern",
    "Surgical Safety Technologies, Toronto, Canada",
    "January 2025 – May 2025",
    [
      "Developed and deployed automated Splunk alerts that reduced manual monitoring by 1.5+ hours per day and improved issue response time",
      "Created and helped support hundreds of support tickets on Jira; implemented new software and instructions to categorize and analyze trends",
      "Established a R&D inventory management system and installed long-term storage solutions, reducing project startup time, streamlining inventory audits, and lowering potential costs"
    ]
  ],
  [
    "Medical Supply and Distribution Associate",
    "M-Health Solutions, Hamilton, Canada",
    "April 2024 – August 2024",
    [
      "Automated repetitive device configuration tasks using AutoHotKey, reducing setup errors and saving 2+ hours of manual work per day",
      "Facilitated thousands of patients’ healthcare journeys by shipping devices, receiving inbound device kits, and speaking with patients to ensure a smooth heart testing experience",
      "Acquired a deeper understanding of healthcare technology processes and complexities involved in clinic-patient-cardiologist relationships"
    ]
  ],
  [
    "Soccer Trainer",
    "Self-Employed, Kirkland, United States",
    "May 2019 – August 2023",
    [
      "Founded a local youth soccer training business at the start of the pandemic to safely fill the gap in social and physical activity for kids in my community",
      "Managed $1000+ of incoming funds, and decided how to allocate them to new equipment and other costs",
      "Successfully increased the number of clients year-over-year"
    ]
  ]
],
 leadership: "Volunteer & Leadership",
 volunteering: [
  ["Waterloo Engineering Society - Board of Directors","February 2025 - Present"],
  ["Waterloo Engineering Society - Athletics Commissioner","January 2025 - Present"],
  ["University of Waterloo - Class Academic Representative","September 2023 - Present"],
  ["Waterloo Engineering - Orientation Leader (Yearly)","2024 - Present"],
  ["Waterloo Engineering Society - Fitness and Fun Director","2024"]
 ],
 skillsHeading: "Skills & Proficiencies",
 skills: [
  ["Mechanical Design & CAD Modeling","SolidWorks, SolidWorks Simulation, Autodesk Fusion, Autodesk Netfabb, Materialise Magics, Materialise 3-matic, nTop, Abaqus"],
  ["Medical Image Segmentation","Materialise Mimics, 3D Slicer"],
  ["Additive Manufacturing","3D Printing, DMLS, DLP, FDM, SLA, SLS"],
  ["Data Analysis","Splunk, Jira, Python"],
  ["Engineering Practices","Patent Drafting, Research Documentation and Frameworks, System Optimization, Process Automation, Machining, FEA, µCT Imaging and Analysis"],
  ["Programming & Automation","C++, AutoHotKey, Python"],
  ["Certifications","TCPS2, WHMIS"]
 ]
};

if(typeof module!=='undefined')module.exports=portfolio;
