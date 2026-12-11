import canonAplioGo from "./img/ultrasound/canon_aplio_go.jpg";
import toshibaAplio500 from "./img/ultrasound/toshiba_aplio_500.jpg";
import xario from "./img/ultrasound/xario.jpg";
import pacsImg2 from "./img/it/pacs2.png";
import pacsImg1 from "./img/it/pacs1.png";
import vitreaImg1 from "./img/it/vitrea1.png";

export const allProducts = [
  // -----------------------
  // ULTRASOUND PRODUCTS
  // -----------------------
  {
    id: 1,
    category: "Ultrasound",
    name: "Canon Aplio Go",
    slug: "canon-aplio-go-ultrasound",
    metaTitle: "Canon Aplio Go Ultrasound System",
    metaDescription:
      "Portable Canon Aplio Go ultrasound with SMI, AI scan assist, and multi-probe support for clinics, hospitals, and mobile imaging.",
    keywords: [
      "Canon Aplio Go",
      "portable ultrasound system",
      "SMI ultrasound",
      "AI scan assist",
      "diagnostic ultrasound"
    ],
    images: [canonAplioGo, canonAplioGo],
    imageAlts: [
      "Canon Aplio Go portable ultrasound system",
      "Canon Aplio Go ultrasound console side view"
    ],
    shortSpecs: [
      "17” HD Touchscreen",
      "Advanced Doppler Imaging",
      "AI-Based Scan Assist",
      "Lightweight & Portable"
    ],
    features: [
      "Superb Micro-Vascular Imaging (SMI) for blood flow visualization",
      "Wide transducer compatibility for multiple clinical applications",
      // TODO(owner): confirm cloud integration capability and approved wording before publishing.
      "Wireless data transfer and network connectivity (confirm available options for your configuration)",
      "Lightweight design intended to support portable use"
    ],
    specs: {
      display: "17-inch Full HD Touchscreen",
      doppler: "Color Doppler, Power Doppler, SMI",
      probes: "Linear, Convex, Cardiac, Endocavity",
      imagingModes: "B-mode, M-mode, SMI, 4D imaging",
      storage: "512GB SSD",
      connectivity: "USB, WiFi, DICOM, LAN",
      weight: "Under 8 kg",
      warranty: "1 Year Manufacturer Warranty"
    },
    fullDetails:
      // TODO(owner): review/approve manufacturer-sourced clinical claims and deployment wording.
      "Canon Aplio Go is a portable ultrasound system designed for imaging in clinical settings. It includes scan-assist features, SMI technology, and broad transducer compatibility. Confirm suitability, configuration, and clinical use with Biozaz and the manufacturer documentation."
  },
  {
    id: 2,
    category: "Ultrasound",
    name: "Toshiba Aplio 500",
    slug: "toshiba-aplio-500-ultrasound",
    metaTitle: "Toshiba Aplio 500 Ultrasound",
    metaDescription:
      "High-end Toshiba Aplio 500 ultrasound with elastography and advanced Doppler imaging for precise multi-specialty diagnostics.",
    keywords: [
      "Toshiba Aplio 500",
      "high-end ultrasound",
      "elastography ultrasound",
      "Doppler imaging",
      "diagnostic imaging system"
    ],
    images: [toshibaAplio500, toshibaAplio500],
    imageAlts: [
      "Toshiba Aplio 500 ultrasound system front view",
      "Toshiba Aplio 500 ultrasound console"
    ],
    shortSpecs: [
      "Premium High-End System",
      "Crystal-Clear Doppler Imaging",
      "Elastography Support",
      "Advanced Imaging Engine"
    ],
    features: [
      "Precision imaging engine for highly accurate diagnostics",
      "Advanced elastography to assess tissue stiffness",
      "High-end transducer variety for multiple applications",
      "Optimized workflow with customizable presets"
    ],
    specs: {
      display: "19-inch HD LED Display",
      doppler: "Color Doppler, PW Doppler",
      probes: "Convex, Linear, Phased Array",
      imagingModes: "2D, M-mode, 3D/4D",
      storage: "1TB Internal",
      connectivity: "DICOM, USB, LAN",
      weight: "Approx 85 kg",
      warranty: "2 Years Manufacturer Warranty"
    },
    fullDetails:
      "Toshiba Aplio 500 is a high-end ultrasound platform offering unmatched image clarity and workflow efficiency. Its advanced imaging engine, combined with elastography and Doppler imaging, allows precise diagnostics across cardiology, radiology, and general imaging applications."
  },
  {
    id: 3,
    category: "Ultrasound",
    name: "Xario 200",
    slug: "xario-200-ultrasound",
    metaTitle: "Xario 200 Ultrasound System",
    metaDescription:
      "Compact Xario 200 ultrasound with high-resolution B-mode, fast optimization, and versatile probe support for clinics and hospitals.",
    keywords: [
      "Xario 200",
      "compact ultrasound",
      "B-mode ultrasound",
      "portable imaging system",
      "clinical ultrasound"
    ],
    images: [xario, xario],
    imageAlts: [
      "Xario 200 ultrasound system monitor and console",
      "Xario 200 compact ultrasound machine"
    ],
    shortSpecs: [
      "Compact High-Performance Design",
      "High-Resolution B-Mode",
      "Fast Scan Optimization",
      "Portable for Multiple Settings"
    ],
    features: [
      "Advanced beamforming architecture for superior image quality",
      "Quick scan one-touch optimization",
      "Lightweight and ergonomic for mobile imaging",
      "Supports wide range of probes for clinical versatility"
    ],
    specs: {
      display: "19-inch articulating HD monitor",
      doppler: "Color, Power, PW Doppler",
      probes: "Convex, Linear, Endocavity, Cardiac",
      imagingModes: "2D, M-mode, Doppler",
      storage: "500GB Internal HDD",
      connectivity: "DICOM, USB, LAN",
      weight: "Approx 55 kg",
      warranty: "1 Year Manufacturer Warranty"
    },
    fullDetails:
      "Xario 200 combines high performance with compact portability. Designed for multi-specialty imaging, it offers superior B-mode resolution, fast optimization, and a lightweight chassis for flexible deployment in clinics and hospitals."
  },

  // -----------------------
  // HEALTHCARE IT PRODUCTS
  // -----------------------
 {
  id: 20,
  category: "Healthcare IT",
  name: "BIOZAZ Web-Based Zero Footprint PACS & DICOM Viewer",
  slug: "biozaz-web-based-pacs-dicom-viewer",
  metaTitle: "BIOZAZ Web-Based PACS & DICOM Viewer",
  metaDescription:
    "Zero-footprint web PACS & DICOM viewer with AI workflows, secure sharing, and hybrid cloud backup for hospitals and clinics.",
  keywords: [
    "web based PACS",
    "DICOM viewer",
    "zero footprint PACS",
    "radiology workflow",
    "medical imaging software"
  ],
  images: [pacsImg2, pacsImg1], // keep your existing images
  imageAlts: [
    "BIOZAZ web-based PACS and DICOM viewer interface",
    "PACS workstation dashboard for radiology imaging"
  ],
  shortSpecs: [
    "Zero-Footprint Web Viewer (No installation required)",
    "Supports CT, MRI, Ultrasound, X-Ray, CR/DR, Fluoroscopy, OPG",
    "AI-assisted workflow optimization",
    "Encrypted & secure image sharing",
    "Hybrid Cloud + Local Backup"
  ],
  features: [
    "Instant access to radiology images from any device",
    "AI-assisted workflow for radiologists",
    "Advanced tools: MPR, cine loops, annotations, measurements",
    "Study comparison and reporting tools",
    "Automated image routing, archiving, and backup",
    "Multi-user dashboards with role-based access",
    "Fully tele-radiology ready for remote reporting",
    "Mobile and desktop friendly interface"
  ],
  specs: {
    storage: "50TB base, expandable to 200TB",
    modalities: "CT, MRI, Ultrasound, X-Ray, CR/DR, Fluoroscopy, OPG",
    compliance: "DICOM 3.0, HL7, IHE",
    server: "Linux / Windows environment",
    dataProtection: "RAID 5/6 support",
    backup: "Hybrid Cloud + Local redundancy",
    networking: "1Gbps / 10Gbps",
    viewerOptions: "Web-based zero-footprint viewer + optional desktop client",
    warranty: "2-Year service warranty (extendable)"
  },
  fullDetails:
    "BIOZAZ proudly presents its advanced Web-Based Zero Footprint PACS & DICOM Viewer, a complete imaging solution designed to enhance radiology workflows for hospitals, clinics, and diagnostic centers. Built with modern web technologies, BIOZAZ PACS allows secure, high-speed access to medical images without the need for software installation or heavy hardware. Radiologists, clinicians, and technicians can access studies anytime, anywhere, using only a web browser. \n\n" +
    "Our PACS system supports all major imaging modalities—including CT, MRI, Ultrasound, X-Ray, CR/DR, Fluoroscopy, and OPG—and delivers smooth, reliable performance even for large datasets. With AI-assisted workflow tools, automated routing, a zero-footprint viewer, and seamless integration with HIS/RIS/EMR systems, BIOZAZ PACS ensures a digital, efficient, and patient-friendly imaging environment. \n\n" +
    "Benefits for Healthcare Facilities:\n" +
    "- Hospitals: Centralized archive, eliminates film/CD costs, scalable multi-site operations\n" +
    "- Radiologists: Faster study access, efficient reporting tools, tele-radiology ready\n" +
    "- Patients: Quick report delivery, better diagnostic turnaround, convenient digital access\n\n" +
    "Ideal for small, medium, and large hospitals, diagnostic & imaging centers, tele-radiology services, mobile imaging units, and specialized clinics such as Orthopedics, Oncology, and Cardiology."
},

  {
    id: 21,
    category: "Healthcare IT",
    name: "Vitrea 3D Visualization Software",
    slug: "vitrea-3d-visualization-software",
    metaTitle: "Vitrea 3D/4D Visualization Software",
    metaDescription:
      "Vitrea 3D/4D visualization with AI-assisted reconstruction and multi-modality support for advanced radiology imaging.",
    keywords: [
      "Vitrea 3D visualization",
      "medical imaging software",
      "3D reconstruction",
      "radiology visualization",
      "CT MRI PET ultrasound"
    ],
    images: [vitreaImg1, vitreaImg1],
    imageAlts: [
      "Vitrea 3D visualization software interface",
      "3D medical imaging reconstruction view in Vitrea"
    ],
    shortSpecs: [
      "3D/4D Medical Imaging",
      "AI-Powered Visualization",
      "Multi-Modality Support",
      "Cloud/Local Deployment"
    ],
    features: [
      "Advanced 3D/4D medical image reconstruction",
      "AI-assisted workflow for radiologists",
      "Supports CT, MRI, PET, Ultrasound",
      "Cardiac, neuro, vascular visualization tools",
      "Collaborative multi-user environment",
      "GPU-optimized fast rendering"
    ],
    specs: {
      modalities: "CT, MRI, PET, Ultrasound",
      processing: "GPU-accelerated rendering",
      deployment: "Cloud / On-Premise",
      viewing: "Web & Desktop Viewer",
      systemReq: "NVIDIA GPU, 16GB RAM, i7 Processor",
      export: "DICOM, MP4, STL",
      warranty: "1 Year Software Support"
    },
    fullDetails:
      "Vitrea provides advanced 3D/4D visualization for radiology professionals. With AI-powered reconstruction and multi-modality support, it delivers precise diagnostic insights and collaborative workflows for advanced medical imaging."
  }
];
