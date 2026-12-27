const DATA = [
 {
  "id": "exam-see",
  "title": "SEE (Class 10)",
  "type": "exam",
  "leads_to": [
   "plus2-science-biology",
   "plus2-science-math",
   "diploma-nursing",
   "diploma-pharmacy",
   "diploma-lab-technology",
   "diploma-radiography",
   "diploma-ayurveda",
   "diploma-physiotherapy",
   "diploma-computer-engineering",
   "diploma-electrical-engineering",
   "diploma-architecture-engineering",
   "diploma-plant-science",
   "diploma-forestry",
   "plus2-science-biology-maths",
   "diploma-agriculture",
   "diploma-food-dairy-technology"
  ],
  "pending_edges": [
   {
    "to": "diploma-general-medicine",
    "status": "unverified"
   },
   {
    "to": "diploma-civil-engineering",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "plus2-science-biology",
  "title": "+2 Science (Biology)",
  "type": "stream",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3"
  ],
  "pending_edges": [
   {
    "to": "exam-afu-entrance",
    "status": "conflict"
   },
   {
    "to": "exam-csit-entrance",
    "status": "conflict"
   },
   {
    "to": "exam-food-tech-entrance",
    "status": "conflict"
   },
   {
    "to": "exam-iof-bsc-forestry",
    "status": "conflict"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "plus2-science-math",
  "title": "+2 Science (Mathematics)",
  "type": "stream",
  "leads_to": [
   "exam-ioe-entrance"
  ],
  "pending_edges": [
   {
    "to": "exam-iof-bsc-forestry",
    "status": "conflict"
   },
   {
    "to": "exam-csit-entrance",
    "status": "unverified"
   },
   {
    "to": "exam-food-tech-entrance",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "diploma-general-medicine",
  "title": "PCL General Medicine (HA)",
  "type": "diploma",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3"
  ],
  "pending_edges": [
   {
    "to": "career-health-assistant",
    "status": "unverified"
   }
  ],
  "requirements": "SEE or equivalent, minimum GPA 2.0, with Mathematics, English and Science",
  "duration": "3 years",
  "source_url": "https://ctevt.org.np/uploads/docs/2024-07-28_CURRICULUM%20for%20General%20Medicine%202024.pdf",
  "source_quote": "SLC or SEE or Equivalent Pass with minimum GPA 2.0",
  "additional_sources": [
   "https://ctevtbagmati.org.np/exam/level_details/2",
   "https://collegesinnepal.com/entrance-exams/ctevt"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "diploma-nursing",
  "title": "PCL Nursing",
  "type": "diploma",
  "leads_to": [
   "career-nurse",
   "exam-mecee-group3",
   "exam-mecee-group4"
  ],
  "pending_edges": [],
  "requirements": "SEE with minimum GPA 2.0 and C grade in compulsory Mathematics, English and Science",
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/uploads/exam/BFC8Z1IvUY82KBJZ.pdf",
  "source_quote": "SEE with minimum GPA 2.0 and C grade",
  "additional_sources": [
   "https://ctevtbagmati.org.np/exam/level_details/2",
   "https://collegesinnepal.com/entrance-exams/ctevt"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-pharmacy",
  "title": "Diploma in Pharmacy",
  "type": "diploma",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3"
  ],
  "pending_edges": [],
  "requirements": null,
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Pharmacy (04)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-lab-technology",
  "title": "Diploma in Medical Laboratory Technology",
  "type": "diploma",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3"
  ],
  "pending_edges": [],
  "requirements": null,
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Medical Laboratory Technology (05)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-radiography",
  "title": "Diploma in Diagnostic Radiography",
  "type": "diploma",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3"
  ],
  "pending_edges": [],
  "requirements": null,
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Diagnostic Radiography (21)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-ayurveda",
  "title": "Diploma in General Ayurved Medicine",
  "type": "diploma",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3"
  ],
  "pending_edges": [],
  "requirements": null,
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "General Ayurved Medicine (22)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-physiotherapy",
  "title": "Diploma in Physiotherapy",
  "type": "diploma",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3"
  ],
  "pending_edges": [],
  "requirements": null,
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Physiotherapy (32)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-civil-engineering",
  "title": "Diploma in Civil Engineering",
  "type": "diploma",
  "leads_to": [
   "exam-ioe-entrance"
  ],
  "pending_edges": [
   {
    "to": "career-civil-sub-engineer",
    "status": "unverified"
   },
   {
    "to": "exam-csit-entrance",
    "status": "unverified"
   }
  ],
  "requirements": "SEE with minimum C in compulsory Mathematics and Science and D+ in English",
  "duration": "3 years",
  "source_url": "https://ctevt.org.np/uploads/docs/2023-07-12_diploma_in_civil_engineering_revised_2021.pdf",
  "source_quote": "SLC Pass or SEE with minimum C grade in Compulsory Mathematics & Science",
  "additional_sources": [
   "https://ctevtbagmati.org.np/exam/level_details/2"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "diploma-computer-engineering",
  "title": "Diploma in Computer Engineering",
  "type": "diploma",
  "leads_to": [
   "exam-ioe-entrance"
  ],
  "pending_edges": [
   {
    "to": "exam-csit-entrance",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": "3 years (6 semesters)",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Computer Engineering (09)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-electrical-engineering",
  "title": "Diploma in Electrical Engineering",
  "type": "diploma",
  "leads_to": [
   "exam-ioe-entrance"
  ],
  "pending_edges": [
   {
    "to": "exam-csit-entrance",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": "3 years (6 semesters)",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Electrical Engineering (10)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-architecture-engineering",
  "title": "Diploma in Architecture Engineering",
  "type": "diploma",
  "leads_to": [
   "exam-ioe-entrance"
  ],
  "pending_edges": [
   {
    "to": "exam-csit-entrance",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": "3 years (6 semesters)",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Architecture Engineering (24)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-plant-science",
  "title": "Diploma in Agriculture (Plant Science)",
  "type": "diploma",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Plant Science (06)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "diploma-forestry",
  "title": "Diploma in Forestry",
  "type": "diploma",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "exam-iof-bsc-forestry",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": "3 years",
  "source_url": "https://ctevtbagmati.org.np/exam/level_details/2",
  "source_quote": "Forestry ()",
  "additional_sources": [
   "https://iof.tu.edu.np/pages/bachelor-of-science-in-forestry-2132"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "exam-mecee-group1",
  "title": "MEC entrance: MBBS, BDS, BSc Nursing",
  "type": "exam",
  "leads_to": [
   "degree-mbbs",
   "degree-bds",
   "degree-bsc-nursing"
  ],
  "pending_edges": [],
  "requirements": "10+2 Science with Physics, Chemistry and Biology, 50% or GPA 2.4; OR health diploma (General Medicine, Lab, Ophthalmic, Dental, Pharmacy, Ayurveda, Radiography, Physiotherapy) with Grade 12 Science equivalence, 50% in both, and council registration",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "exam-mecee-group2",
  "title": "MEC entrance: Pharmacy and allied health",
  "type": "exam",
  "leads_to": [
   "degree-bpharm",
   "degree-bsc-mlt",
   "degree-bsc-mit",
   "degree-bpt",
   "degree-bams",
   "degree-boptometry"
  ],
  "pending_edges": [],
  "requirements": "10+2 Science with Physics, Chemistry and Biology, 50% or GPA 2.4; OR listed health diploma with equivalence, 50% and council registration; OR Ayurveda, Lab, Radiography/Radiotherapy, Physiotherapy, Pharmacy or Ophthalmic diploma with 50% and council registration",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "exam-mecee-group3",
  "title": "MEC entrance: Public Health",
  "type": "exam",
  "leads_to": [
   "degree-bph"
  ],
  "pending_edges": [],
  "requirements": "10+2 Science with Physics, Chemistry and Biology, 50% or GPA 2.4; OR listed health diploma (including Nursing) with 50% and council registration",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "exam-mecee-group4",
  "title": "MEC entrance: Bachelor in Nursing Science",
  "type": "exam",
  "leads_to": [
   "degree-bns"
  ],
  "pending_edges": [],
  "requirements": "PCL/Diploma in Nursing with at least 50% and Nepal Nursing Council registration",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "Registered in Nepal Nursing Council",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "exam-ioe-entrance",
  "title": "IOE BE/BArch entrance (TU)",
  "type": "exam",
  "leads_to": [
   "degree-be-civil",
   "degree-be-computer",
   "degree-be-electrical",
   "degree-barch"
  ],
  "pending_edges": [],
  "requirements": "10+2 Science with at least C in all subjects, with Physics, Chemistry and two Mathematics papers (200 marks); OR PCL Science 45% with the same subjects; OR 3-year Engineering diploma with 45%",
  "duration": null,
  "source_url": "https://portal.tu.edu.np/downloads/EngineeringCollege2081_2024_09_02_10_27_58.pdf",
  "source_quote": "10+2 Science with at least grade - C in all subjects",
  "additional_sources": [
   "https://ioe.tu.edu.np/pages/admission-and-scholarship-2688"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "exam-csit-entrance",
  "title": "BSc CSIT entrance (TU IOST)",
  "type": "exam",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "degree-bsc-csit",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": "https://snsc.tu.edu.np/courses/703",
  "source_quote": "minimum full marks 100/100 in Physics and Mathematics",
  "additional_sources": [
   "https://www.tuiost.edu.np/storage/download/bsccsit-first-two-years454.pdf"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "exam-food-tech-entrance",
  "title": "B.Tech Food Technology entrance (TU)",
  "type": "exam",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "degree-btech-food",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": "https://cct.tu.edu.np/courses/194",
  "source_quote": "securing at least second division",
  "additional_sources": [
   "https://portal.tu.edu.np/downloads/2025_03_24_09_58_23.pdf",
   "https://edusanjal.com/admission/admissions-open-btech-food-technology-tribhuvan-university/"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "exam-afu-entrance",
  "title": "AFU undergraduate entrance",
  "type": "exam",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "degree-bsc-agriculture",
    "status": "unverified"
   },
   {
    "to": "degree-bvsc-ah",
    "status": "unverified"
   },
   {
    "to": "degree-bsc-forestry",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": "https://afu.edu.np/documents/872789ff01f6c1b4936f1e8dafa15af3.pdf",
  "source_quote": "securing a minimum of 50% marks in aggregate",
  "additional_sources": [
   "https://edusanjal.com/course/bachelor-of-science-in-agriculture-bsc-ag-agriculture-and-forestry-university/"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "degree-mbbs",
  "title": "MBBS",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-doctor",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bds",
  "title": "BDS (Dental Surgery)",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-dentist",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bsc-nursing",
  "title": "BSc Nursing",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-nurse",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bns",
  "title": "Bachelor in Nursing Science",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-nurse",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "Registered in Nepal Nursing Council",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bpharm",
  "title": "BPharm",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-pharmacist",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bsc-mlt",
  "title": "BSc Medical Laboratory Technology",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-lab-technologist",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bsc-mit",
  "title": "BSc Medical Imaging Technology",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-imaging-technologist",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bpt",
  "title": "Bachelor of Physiotherapy",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-physiotherapist",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bams",
  "title": "BAMS (Ayurveda)",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-ayurveda-doctor",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bph",
  "title": "Bachelor of Public Health",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-public-health-officer",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-be-civil",
  "title": "BE Civil Engineering",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-civil-engineer",
    "status": "unverified"
   }
  ],
  "requirements": "IOE entrance (TU route)",
  "duration": "4 years",
  "source_url": "https://portal.tu.edu.np/downloads/EngineeringCollege2081_2024_09_02_10_27_58.pdf",
  "source_quote": "10+2 Science with at least grade - C in all subjects",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-be-computer",
  "title": "BE Computer Engineering",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-computer-engineer",
    "status": "unverified"
   }
  ],
  "requirements": "IOE entrance (TU route)",
  "duration": "4 years",
  "source_url": "https://portal.tu.edu.np/downloads/EngineeringCollege2081_2024_09_02_10_27_58.pdf",
  "source_quote": "10+2 Science with at least grade - C in all subjects",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-be-electrical",
  "title": "BE Electrical Engineering",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-electrical-engineer",
    "status": "unverified"
   }
  ],
  "requirements": "IOE entrance (TU route)",
  "duration": "4 years",
  "source_url": "https://portal.tu.edu.np/downloads/EngineeringCollege2081_2024_09_02_10_27_58.pdf",
  "source_quote": "10+2 Science with at least grade - C in all subjects",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-barch",
  "title": "Bachelor of Architecture",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-architect",
    "status": "unverified"
   }
  ],
  "requirements": "IOE entrance (TU route)",
  "duration": "5 years",
  "source_url": "https://portal.tu.edu.np/downloads/EngineeringCollege2081_2024_09_02_10_27_58.pdf",
  "source_quote": "10+2 Science with at least grade - C in all subjects",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "degree-bsc-csit",
  "title": "BSc CSIT",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-it-professional",
    "status": "unverified"
   }
  ],
  "requirements": "TU IOST entrance",
  "duration": "4 years",
  "source_url": "https://www.tuiost.edu.np/storage/download/bsccsit-first-two-years454.pdf",
  "source_quote": "four academic years",
  "additional_sources": [
   "https://snsc.tu.edu.np/courses/703"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "degree-btech-food",
  "title": "B.Tech Food Technology",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-food-technologist",
    "status": "unverified"
   }
  ],
  "requirements": "Entrance exam",
  "duration": "4 years",
  "source_url": "https://cct.tu.edu.np/courses/194",
  "source_quote": "Bachelors' Degree in Food Technology (4 year)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "degree-bsc-agriculture",
  "title": "BSc Agriculture",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-agriculture-officer",
    "status": "unverified"
   }
  ],
  "requirements": "Entrance exam (AFU or TU IAAS)",
  "duration": "4 years",
  "source_url": "https://portal.tu.edu.np/downloads/B.Sc.AgCurriculumRevisied20_2024_07_16_12_02_24.pdf",
  "source_quote": "four years",
  "additional_sources": [
   "https://afu.edu.np/documents/872789ff01f6c1b4936f1e8dafa15af3.pdf"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "degree-bvsc-ah",
  "title": "B.V.Sc. & A.H. (Veterinary)",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-veterinarian",
    "status": "unverified"
   }
  ],
  "requirements": "Entrance exam (AFU or TU IAAS)",
  "duration": "5 years",
  "source_url": "https://old.afu.edu.np/sites/default/files/B.V.Sc_.%20&%20A.H.%20Bulletin.pdf",
  "source_quote": "ten -semester (five years)",
  "additional_sources": [
   "https://portal.tu.edu.np/downloads/BScAg-Curriculum-Revised-2020_2024_07_16_12_03_07.pdf"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "degree-bsc-forestry",
  "title": "BSc Forestry",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-forester",
    "status": "unverified"
   }
  ],
  "requirements": "Entrance exam (AFU or TU IOF)",
  "duration": "4 years",
  "source_url": "https://iof.tu.edu.np/pages/bachelor-of-science-in-forestry-2132",
  "source_quote": "4 years (8 semesters)",
  "additional_sources": [
   "https://afu.edu.np/documents/872789ff01f6c1b4936f1e8dafa15af3.pdf",
   "https://edusanjal.com/admission/tu-institute-forestry-announces-admission-open-b-sc-forestry/"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "career-doctor",
  "title": "Doctor",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-dentist",
  "title": "Dentist",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-nurse",
  "title": "Nurse",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-health-assistant",
  "title": "Health Assistant",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-pharmacist",
  "title": "Pharmacist",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-lab-technologist",
  "title": "Medical Lab Technologist",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-imaging-technologist",
  "title": "Medical Imaging Technologist",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-physiotherapist",
  "title": "Physiotherapist",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-ayurveda-doctor",
  "title": "Ayurveda Doctor",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-public-health-officer",
  "title": "Public Health Officer",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-civil-sub-engineer",
  "title": "Civil Sub-Engineer / Technician",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-civil-engineer",
  "title": "Civil Engineer",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": "Nepal Engineering Council registration examination",
  "duration": null,
  "source_url": "https://nec.gov.np/uploads/root/1763715733799_The%20Nepal%20Engineering%20Council%20Act,%202055%20(1999).pdf",
  "source_quote": "conducted for the purpose of registration of qualified engineers",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "career-computer-engineer",
  "title": "Computer Engineer",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": "Nepal Engineering Council registration examination",
  "duration": null,
  "source_url": "https://nec.gov.np/uploads/root/1763715733799_The%20Nepal%20Engineering%20Council%20Act,%202055%20(1999).pdf",
  "source_quote": "conducted for the purpose of registration of qualified engineers",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "career-electrical-engineer",
  "title": "Electrical Engineer",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": "Nepal Engineering Council registration examination",
  "duration": null,
  "source_url": "https://nec.gov.np/uploads/root/1763715733799_The%20Nepal%20Engineering%20Council%20Act,%202055%20(1999).pdf",
  "source_quote": "conducted for the purpose of registration of qualified engineers",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "career-architect",
  "title": "Architect",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-it-professional",
  "title": "Software / IT Professional",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-agriculture-officer",
  "title": "Agriculture Professional",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-veterinarian",
  "title": "Veterinarian",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": "Nepal Veterinary Council licensure exam (NLEV)",
  "duration": null,
  "source_url": "http://www.vcn.gov.np/uploads/files/NLEV%20Guidelines_rev_%201_2077_06_21%20[2020].pdf",
  "source_quote": "is required for all new graduates of Bachelor of Veterinary Science",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "career-forester",
  "title": "Forestry Professional",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "career-food-technologist",
  "title": "Food Technologist",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "plus2-science-biology-maths",
  "title": "+2 Science (Biology and Mathematics)",
  "type": "stream",
  "leads_to": [
   "exam-mecee-group1",
   "exam-mecee-group2",
   "exam-mecee-group3",
   "exam-ioe-entrance"
  ],
  "pending_edges": [
   {
    "to": "exam-iaas-agriculture-veterinary",
    "status": "conflict"
   },
   {
    "to": "exam-iof-bsc-forestry",
    "status": "conflict"
   },
   {
    "to": "exam-csit-entrance",
    "status": "unverified"
   },
   {
    "to": "exam-food-tech-entrance",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 },
 {
  "id": "diploma-agriculture",
  "title": "Diploma / ISc in Agriculture",
  "type": "diploma",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "exam-iof-bsc-forestry",
    "status": "conflict"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": "https://iof.tu.edu.np/pages/bachelor-of-science-in-forestry-2132",
  "source_quote": "Diploma / ISc in Agriculture",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "diploma-food-dairy-technology",
  "title": "Diploma in Food and Dairy Technology",
  "type": "diploma",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "exam-food-tech-entrance",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": "3 years (6 semesters)",
  "source_url": "https://portal.tu.edu.np/downloads/2025_03_24_09_58_23.pdf",
  "source_quote": "Applicants passing 3-year diploma in Food & Dairy technology from CTEVT",
  "additional_sources": [
   "https://ctevtbagmati.org.np/exam/level_details/2"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "unverified"
 },
 {
  "id": "exam-iaas-agriculture-veterinary",
  "title": "IAAS Entrance (BSc Ag, BVSc & AH)",
  "type": "exam",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "degree-bsc-agriculture",
    "status": "unverified"
   },
   {
    "to": "degree-bvsc-ah",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": "https://portal.tu.edu.np/downloads/B.Sc.AgCurriculumRevisied20_2024_07_16_12_02_24.pdf",
  "source_quote": "securing a minimum of 50",
  "additional_sources": [
   "https://portal.tu.edu.np/downloads/BScAg-Curriculum-Revised-2020_2024_07_16_12_03_07.pdf"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "exam-iof-bsc-forestry",
  "title": "IOF BSc Forestry Entrance",
  "type": "exam",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "degree-bsc-forestry",
    "status": "unverified"
   }
  ],
  "requirements": null,
  "duration": null,
  "source_url": "https://iof.tu.edu.np/pages/bachelor-of-science-in-forestry-2132",
  "source_quote": "Minimum of 40% marks in aggregate, or 2 GPA",
  "additional_sources": [
   "https://edusanjal.com/admission/tu-institute-forestry-announces-admission-open-b-sc-forestry/"
  ],
  "checked_on": "2026-12-27",
  "checked_via": "search excerpt of the page",
  "status": "conflict"
 },
 {
  "id": "degree-boptometry",
  "title": "Bachelor of Optometry",
  "type": "degree",
  "leads_to": [],
  "pending_edges": [
   {
    "to": "career-optometrist",
    "status": "unverified"
   }
  ],
  "requirements": "MEC entrance",
  "duration": null,
  "source_url": "https://mec.gov.np/uploads/shares/curriculumn/syllabus_bachelor_program_revised_final_2082-05-02.pdf",
  "source_quote": "passed 10+2 Science or equivalent (with Physics, Chemistry and Biology)",
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": "page opened",
  "status": "confirmed"
 },
 {
  "id": "career-optometrist",
  "title": "Optometrist",
  "type": "career",
  "leads_to": [],
  "pending_edges": [],
  "requirements": null,
  "duration": null,
  "source_url": null,
  "source_quote": null,
  "additional_sources": [],
  "checked_on": "2026-12-27",
  "checked_via": null,
  "status": "unverified"
 }
];
