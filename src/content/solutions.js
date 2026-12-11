// Factual, non-promotional solution guides. Claims are limited to general
// technology practice and the existing Biozaz service descriptions; no
// certifications, uptime guarantees, partnerships or clinical outcomes are asserted.

export const solutions = [
  {
    slug: "pacs",
    name: "PACS",
    path: "/solutions/pacs",
    title: "PACS Planning and Imaging Archives",
    description:
      "Understand how PACS supports image storage and retrieval, and what facilities should confirm before deployment.",
    h1: "PACS for Diagnostic Imaging Workflows",
    eyebrow: "Healthcare IT Solution",
    directAnswer:
      "A PACS (Picture Archiving and Communication System) stores, indexes, and distributes medical images so authorized users can retrieve studies when needed. Before deployment, facilities should confirm modality connectivity, expected study volume, retention needs, user access, backup, and network capacity to avoid workflow delays after go-live.",
    intro: [
      "A PACS (Picture Archiving and Communication System) stores, indexes and distributes diagnostic images so authorized clinicians can retrieve studies when they need them. Biozaz helps facilities consider PACS as part of the wider imaging workflow rather than as an isolated software purchase.",
      "A practical evaluation looks at modality connectivity, study volume, retention requirements, user roles, reporting integration, backup and network capacity. Confirming these points early helps avoid archive bottlenecks and access problems after deployment."
    ],
    sections: [
      {
        title: "What to Confirm Before Deployment",
        body: "Review which modalities will send studies, expected daily volume, retention rules, supported formats, user groups and the reporting workflow. Confirm how studies will be indexed and how access will be granted to clinicians outside the radiology department."
      },
      {
        title: "Archive and Continuity Planning",
        body: "Image archives grow over time. Plan storage capacity, redundancy, backup frequency and restoration testing alongside user training. A clear ownership model for archives and access rights is as important as the software itself."
      }
    ],
    faqs: [
      {
        question: "What does a PACS do?",
        answer:
          "A PACS receives, stores, indexes and distributes medical images so authorized users can retrieve and review studies from approved systems."
      },
      {
        question: "Does PACS replace a DICOM viewer?",
        answer:
          "Not necessarily. A PACS manages the archive and workflow; a DICOM viewer provides the interface used to display and review images. Some deployments include both as separate components."
      }
    ]
  },
  {
    slug: "dicom-viewer",
    name: "DICOM Viewer",
    path: "/solutions/dicom-viewer",
    title: "DICOM Viewer and Zero-Footprint Access",
    description:
      "Learn how DICOM viewers support image review and what to check for browser-based, zero-footprint access.",
    h1: "DICOM Viewing for Clinical Review",
    eyebrow: "Healthcare IT Solution",
    directAnswer:
      "A DICOM viewer displays medical images for clinical review and comparison. A zero-footprint viewer runs in a supported web browser, which can simplify access for authorized users, but facilities should still confirm supported modalities, permissions, browser requirements, network access, and audit controls before rollout.",
    intro: [
      "A DICOM viewer displays medical images and related study information. Viewers are used by radiologists, referring clinicians and technicians to review images, compare prior studies and measure findings within approved workflows.",
      "Biozaz supplies web-based, zero-footprint PACS and DICOM viewer solutions. A zero-footprint viewer runs in a supported browser without installing software on each workstation, which can simplify access for authorized users across approved devices."
    ],
    sections: [
      {
        title: "Viewer Capabilities to Evaluate",
        body: "Check supported modalities, study comparison, measurement and annotation tools, image export controls, user permissions and audit expectations. Confirm that the viewer fits the way clinicians actually review studies."
      },
      {
        title: "Access and Integration",
        body: "Plan how the viewer connects to the archive, how users authenticate and how study links reach the right people. Browser-based access still requires clear device, network and permission policies."
      }
    ],
    faqs: [
      {
        question: "What is a zero-footprint DICOM viewer?",
        answer:
          "It is a viewer that runs in a web browser without local installation, so authorized users can open studies from supported devices."
      },
      {
        question: "Can a viewer be used on any device?",
        answer:
          "Access depends on the supported browser, display requirements, network policy and the permissions configured for each user. Facilities should confirm these details before rollout."
      }
    ]
  },
  {
    slug: "his-integration",
    name: "HIS Integration",
    path: "/solutions/his-integration",
    title: "HIS, RIS and EMR Integration Planning",
    description:
      "A practical overview of connecting imaging systems with hospital information systems and clinical workflows.",
    h1: "Connecting Imaging with Hospital Systems",
    eyebrow: "Healthcare IT Solution",
    directAnswer:
      "HIS, RIS, and EMR integration connects imaging workflows with patient, order, and report information so teams work from consistent data. A good plan maps which systems are authoritative, which events must be exchanged (often via DICOM or HL7 where supported), and how errors are tested and handled before go-live.",
    intro: [
      "Imaging systems seldom work in isolation. Patient details, orders, reports and study availability often need to move between PACS, RIS, HIS and EMR platforms so that clinical teams can work from consistent information.",
      "Biozaz approaches integration as a workflow question first: which events need to reach which system, who owns the data, and how exceptions are handled. Common standards such as DICOM and HL7 may be used depending on the systems and deployment requirements."
    ],
    sections: [
      {
        title: "Integration Checklist",
        body: "Map patient identity matching, order flow, study routing, report delivery and user access. Agree on error handling and test the full path with representative studies before go-live."
      },
      {
        title: "Data Ownership and Change Control",
        body: "Define which system is authoritative for each data type and how changes are reviewed. Good change control reduces duplicate records and makes troubleshooting easier after deployment."
      }
    ],
    faqs: [
      {
        question: "Which standards are commonly involved?",
        answer:
          "DICOM is widely used for imaging data and workflows, while HL7 messaging is commonly used for exchanging clinical and administrative information. Exact support depends on the systems involved."
      },
      {
        question: "Can Biozaz help assess integration needs?",
        answer:
          "Yes. Biozaz can help map workflow requirements and discuss integration options as part of an equipment or healthcare IT evaluation."
      }
    ]
  },
  {
    slug: "imaging-infrastructure",
    name: "Imaging Infrastructure",
    path: "/solutions/imaging-infrastructure",
    title: "Imaging Storage and Network Planning",
    description:
      "Plan storage capacity, network throughput and backup for diagnostic imaging environments.",
    h1: "Infrastructure for Imaging Workflows",
    eyebrow: "Healthcare IT Solution",
    directAnswer:
      "Imaging infrastructure covers the storage, network, backup, and access controls that move studies from acquisition to review. Plan capacity from expected study volume and retention, confirm network throughput for large studies, and test backup restoration so clinical images remain available and recoverable.",
    intro: [
      "Imaging workflows depend on more than the scanner or the viewer. Storage capacity, network throughput, access policies and backup all affect how quickly studies become available and how safely they remain accessible over time.",
      "Biozaz helps teams plan these practical requirements alongside equipment selection. The aim is a deployment that fits facility infrastructure and expected growth rather than one that only looks suitable on paper."
    ],
    sections: [
      {
        title: "Capacity and Throughput",
        body: "Estimate study volume, average study size and retention period, then allow room for growth. Review internal network paths, upload speeds and any remote access requirements before finalizing the design."
      },
      {
        title: "Backup and Access Control",
        body: "Confirm backup frequency, restoration testing, user roles and audit expectations. Imaging records are clinical information, so availability and access control deserve the same attention as acquisition equipment."
      }
    ],
    faqs: [
      {
        question: "Why does network planning matter for imaging?",
        answer:
          "Large studies need to move between modalities, archives and viewers. Insufficient throughput or poorly planned access paths can slow review even when the equipment itself performs well."
      },
      {
        question: "Should backup cover image archives?",
        answer:
          "Yes. Image archives are part of the clinical record. Facilities should define backup scope, test restoration and document who is responsible for recovery."
      }
    ]
  },
  {
    slug: "support",
    name: "Support Planning",
    path: "/solutions/support",
    title: "Equipment and Imaging Support Planning",
    description:
      "How to plan training, maintenance and service coordination for medical equipment and imaging IT.",
    h1: "Practical Support for Equipment and Imaging IT",
    eyebrow: "Service Planning",
    directAnswer:
      "Support planning defines how medical equipment and imaging IT will be installed, maintained, and escalated when issues occur. Before purchase, confirm training, site requirements, warranty terms, maintenance responsibilities, service contacts, and response expectations so downtime and handoff risks are reduced.",
    intro: [
      "Useful support starts before installation. Training needs, preventive maintenance, environmental requirements, spare parts and escalation paths are easier to agree at procurement than during an outage.",
      "Biozaz supports customers with product guidance, configuration discussions and service coordination. Facilities should confirm final configuration, warranty terms and local service arrangements for every purchase."
    ],
    sections: [
      {
        title: "Before Installation",
        body: "Confirm site requirements, user groups, training schedule, connectivity expectations and the named contacts for service requests. Document who approves changes after deployment."
      },
      {
        title: "After Deployment",
        body: "Keep a maintenance record, review recurring issues and test backup or recovery plans periodically. Clear internal ownership helps teams resolve problems faster and plan upgrades with better information."
      }
    ],
    faqs: [
      {
        question: "What should be included in a support plan?",
        answer:
          "Include training, warranty terms, preventive maintenance, service contacts, escalation steps and realistic response expectations agreed with the provider."
      },
      {
        question: "Do warranty terms differ by product?",
        answer:
          "Yes. Warranty coverage can vary by manufacturer, configuration and region. Confirm the final written terms before procurement."
      }
    ]
  }
];

export const solutionList = solutions;

export const getSolution = (slug) => solutions.find((solution) => solution.slug === slug);
