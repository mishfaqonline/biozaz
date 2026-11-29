export const categories = {
  ultrasound: {
    name: "Ultrasound",
    path: "/ultrasound",
    title: "Ultrasound Systems for Hospitals and Clinics | Biozaz",
    description:
      "Explore portable and advanced ultrasound systems for radiology, cardiology, general imaging, obstetrics, and mobile diagnostic services.",
    h1: "Ultrasound Systems for Clinical Diagnostics",
    productCategory: "Ultrasound",
    intro: [
      "Ultrasound remains one of the most practical diagnostic technologies for modern healthcare facilities because it combines real-time imaging, portability, repeatable workflows, and broad clinical utility. Biozaz helps hospitals, clinics, diagnostic centers, and mobile imaging teams evaluate ultrasound systems based on image quality, probe compatibility, workflow speed, Doppler capability, service support, and long-term ownership needs.",
      "A strong ultrasound purchase is not only about the console. Facilities need the right transducers, DICOM connectivity, reporting workflow, training, preventive maintenance, and a clear plan for common use cases. General imaging teams may prioritize abdominal, small parts, vascular, and obstetric workflows. Cardiology teams need phased-array support and reliable Doppler performance. Mobile providers need compact systems, fast boot times, and durable components.",
      "Biozaz focuses on practical deployment: matching systems to clinical applications, supporting teams after installation, and helping decision makers compare features that affect daily scanning quality. The goal is a dependable imaging platform that improves diagnostic confidence without adding unnecessary operational complexity."
    ],
    sections: [
      {
        title: "What to Evaluate",
        body: "Key evaluation areas include image optimization tools, Doppler sensitivity, probe range, DICOM export, storage, portability, warranty coverage, and local service response. Facilities should also confirm whether presets and workflow shortcuts fit their specialties."
      },
      {
        title: "Clinical Applications",
        body: "Common use cases include abdominal imaging, obstetrics and gynecology, vascular assessment, cardiology, emergency imaging, musculoskeletal scanning, and bedside point-of-care ultrasound."
      }
    ],
    faqs: [
      {
        question: "How should a clinic choose an ultrasound machine?",
        answer:
          "Start with the clinical departments, required probes, imaging modes, patient volume, connectivity needs, and service expectations. Biozaz can help map these requirements to suitable systems."
      },
      {
        question: "Do ultrasound systems need DICOM support?",
        answer:
          "DICOM support is recommended when images must be stored in PACS, shared with radiologists, or integrated into hospital imaging workflows."
      },
      {
        question: "Is portable ultrasound suitable for hospitals?",
        answer:
          "Portable ultrasound can be suitable for hospitals when bedside access, mobility, and fast deployment are priorities, provided the image quality and probe options match the clinical workload."
      }
    ]
  },
  "healthcare-it": {
    name: "Healthcare IT",
    path: "/healthcare-it",
    title: "Healthcare IT, PACS and DICOM Viewer Solutions | Biozaz",
    description:
      "Biozaz healthcare IT solutions include PACS, DICOM viewers, imaging workflow tools, and visualization software for hospitals and diagnostic centers.",
    h1: "Healthcare IT Solutions for Imaging Workflows",
    productCategory: "Healthcare IT",
    intro: [
      "Healthcare IT is now central to safe, fast, and coordinated care. Imaging departments need secure access to studies, reliable archiving, role-based workflows, and tools that help clinicians review diagnostic information without unnecessary software friction. Biozaz provides healthcare IT solutions for medical imaging environments, including PACS, DICOM viewers, visualization platforms, and integration-ready workflow support.",
      "A modern imaging IT platform must serve radiologists, clinicians, technicians, administrators, and patients. Radiologists need fast loading, comparison tools, measurements, annotations, and reporting support. Clinicians need simple access from approved devices. Administrators need storage planning, uptime, backup, and user control. Patients benefit when reports and images move through the system quickly and securely.",
      "Biozaz approaches healthcare IT as an operational system rather than a standalone software purchase. We consider modality connectivity, network performance, archive growth, access control, deployment model, support coverage, and interoperability with existing HIS, RIS, EMR, and clinical workflows."
    ],
    sections: [
      {
        title: "Core Capabilities",
        body: "Important capabilities include zero-footprint viewing, DICOM compatibility, secure sharing, study comparison, multi-modality support, backup strategy, user roles, audit readiness, and integration with hospital systems."
      },
      {
        title: "Deployment Planning",
        body: "Facilities should plan storage capacity, redundancy, network throughput, access policies, and training before deployment. This reduces downtime risk and improves adoption across clinical teams."
      }
    ],
    faqs: [
      {
        question: "What is a zero-footprint DICOM viewer?",
        answer:
          "A zero-footprint viewer runs in a web browser without local workstation installation, making image access easier for authorized users across supported devices."
      },
      {
        question: "Can PACS connect with hospital systems?",
        answer:
          "PACS can typically integrate with imaging modalities and hospital systems through standards such as DICOM and HL7, depending on the deployment requirements."
      },
      {
        question: "Why is backup planning important for imaging IT?",
        answer:
          "Medical images are critical clinical records. Backup and redundancy planning protects availability, supports continuity, and reduces the risk of data loss."
      }
    ],
    relatedLinks: [{ name: "Solution guides", path: "/solutions" }]
  },
  "diagnostic-equipment": {
    name: "Diagnostic Equipment",
    path: "/diagnostic-equipment",
    title: "Diagnostic Equipment and Imaging Technology | Biozaz",
    description:
      "Learn how Biozaz supports diagnostic equipment selection, imaging workflow planning, and medical technology deployment for healthcare facilities.",
    h1: "Diagnostic Equipment and Imaging Technology",
    productCategory: "Ultrasound",
    intro: [
      "Diagnostic equipment gives clinicians the information they need to evaluate patients, plan treatment, and monitor outcomes. Biozaz focuses on diagnostic technologies that are practical for hospitals, clinics, imaging centers, and specialized healthcare providers, including ultrasound systems, imaging software, PACS workflows, and visualization tools.",
      "A diagnostic technology plan should consider clinical scope, throughput, staff capability, facility infrastructure, data management, and service support. Buying isolated equipment without planning image storage, reporting, networking, and preventive maintenance can create avoidable bottlenecks. Biozaz helps connect the equipment decision with the full diagnostic workflow.",
      "For many facilities, the best value comes from equipment that improves daily reliability and fits existing operations. This means matching modality capability to clinical need, confirming integration options, planning training, and understanding maintenance responsibilities before procurement."
    ],
    sections: [
      {
        title: "Procurement Priorities",
        body: "Decision makers should evaluate diagnostic accuracy, uptime expectations, connectivity, user training, warranty, service response, consumables, and the total cost of ownership."
      },
      {
        title: "Workflow Integration",
        body: "Diagnostic equipment should connect cleanly with image storage, reporting, access control, and clinical review workflows so teams can move from acquisition to interpretation efficiently."
      }
    ],
    faqs: [
      {
        question: "What diagnostic equipment does Biozaz focus on?",
        answer:
          "Biozaz focuses on imaging and healthcare technology such as ultrasound systems, PACS, DICOM viewers, visualization software, and related clinical technology."
      },
      {
        question: "Why does equipment connectivity matter?",
        answer:
          "Connectivity helps clinical teams store, retrieve, share, and review diagnostic information efficiently across authorized systems and users."
      },
      {
        question: "How can facilities reduce diagnostic equipment downtime?",
        answer:
          "Facilities can reduce downtime through preventive maintenance, user training, proper environment setup, and responsive service support."
      }
    ]
  }
};

export const categoryList = Object.values(categories);
