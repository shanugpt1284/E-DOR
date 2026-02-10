
import React from 'react';
import { VesselStatus, LocationStock } from './types';

export const IMS_INFO = {
  documentNo: 'F / OPN / 11',
  effectiveDate: '01-11-2022',
  revisionNo: '00',
  issueNo: '02'
};

export const SHUTDOWN_CATEGORIES = {
  NOT_ATTRIBUTABLE: [
    "No Ullage @ Shikrapur/Rasayani",
    "No Ullage @ Chakan/Patalganga",
    "No stock @ HPMR",
    "No stock @ BPMR / BPC Uran",
    "Bullet switchover @ HPMR",
    "Bullet switchover @ BPMR/BPCL Uran",
    "Bullet Switchover at HPCL Chakan/Ptlg",
    "Bullet Switchover at BPCL Shikrapur/Rasayani",
    "PLT Switchover between HPCL Chakan and Ptlg",
    "PLT Switchover between BPCL Shikrapur and Rasayani",
    "PLT Switchover between HPCL and BPCL",
    "Maintenance at HPMR/BPMR",
    "Any Other (not attributable to Pipeline)"
  ],
  ATTRIBUTABLE: [
    "Maintenance at UCSPL",
    "Any Other (Attributable to Pipeline)"
  ]
};

// Flattened for compatibility but we will use categories in the UI
export const SHUTDOWN_REASONS = [
  ...SHUTDOWN_CATEGORIES.NOT_ATTRIBUTABLE,
  ...SHUTDOWN_CATEGORIES.ATTRIBUTABLE
];

export const INITIAL_STORAGE_CONFIG: LocationStock[] = [
  {
    location: 'Chakan',
    company: 'HPCL',
    vessels: [
      { id: 'C1', name: 'TANK - 01', capacity: 1.400, stock: 0.621, status: VesselStatus.SERVICE },
      { id: 'C2', name: 'TANK - 02', capacity: 1.400, stock: 0.103, status: VesselStatus.SERVICE },
      { id: 'C3', name: 'TANK - 03', capacity: 1.400, stock: 0.384, status: VesselStatus.SERVICE },
    ]
  },
  {
    location: 'Shikrapur',
    company: 'BPCL',
    vessels: [
      { id: 'S1', name: 'MSV-01', capacity: 0.300, stock: 0.054, status: VesselStatus.SERVICE },
      { id: 'S2', name: 'MSV-02', capacity: 0.300, stock: 0.000, status: VesselStatus.MAINTENANCE },
      { id: 'S3', name: 'MSV-03', capacity: 0.300, stock: 0.075, status: VesselStatus.SERVICE },
      { id: 'S4', name: 'MSV-04', capacity: 0.600, stock: 0.068, status: VesselStatus.SERVICE },
      { id: 'S5', name: 'MSV-05', capacity: 0.600, stock: 0.536, status: VesselStatus.SERVICE },
      { id: 'S6', name: 'MSV-06', capacity: 0.900, stock: 0.000, status: VesselStatus.HYDRO_TESTING },
      { id: 'S7', name: 'MSV-07', capacity: 0.900, stock: 0.640, status: VesselStatus.SERVICE },
    ]
  },
  {
    location: 'Patalganga',
    company: 'HPCL',
    vessels: [
      { id: 'P1', name: 'MSV-01', capacity: 0.500, stock: 0.356, status: VesselStatus.SERVICE },
      { id: 'P2', name: 'MSV-02', capacity: 0.500, stock: 0.071, status: VesselStatus.SERVICE },
      { id: 'P3', name: 'MSV-03', capacity: 0.500, stock: 0.443, status: VesselStatus.SERVICE },
      { id: 'P4', name: 'MSV-04', capacity: 0.500, stock: 0.382, status: VesselStatus.SERVICE },
    ]
  },
  {
    location: 'Rasayani',
    company: 'BPCL',
    vessels: [
      { id: 'R1', name: 'MSV-01', capacity: 0.600, stock: 0.380, status: VesselStatus.SERVICE },
      { id: 'R2', name: 'MSV-02', capacity: 0.600, stock: 0.220, status: VesselStatus.SERVICE },
      { id: 'R3', name: 'MSV-03', capacity: 0.600, stock: 0.195, status: VesselStatus.SERVICE },
    ]
  }
];

export const PIPELINE_SEGMENTS = [
  { name: 'MUPL (Mahul → Uran)', capacity: 737 },
  { name: 'URAN → SV4', capacity: 1199 },
  { name: 'SV4 → SV11', capacity: 3761 },
  { name: 'SV11 → Shikrapur', capacity: 1658 }
];

export const SPUR_LINES = [
  { name: 'SV4 → Patalganga', capacity: 42 },
  { name: 'SV4 → Rasayani', capacity: 88 },
  { name: 'SV11 → Chakan', capacity: 224 }
];

export const SOURCES = [
  "HPCL-MR (LPG)", "HPCL-MR-AGS", "HPCL-URAN MSV", "BPCL-MR (LPG)", "BPCL-URAN MSV"
];

export const HPCL_SOURCES = [
  "HPCL-MR", "HPCL-MR-AGS", "HPCL-Uran MSV"
];

export const BPCL_SOURCES = [
  "BPCL-MR", "BPCL-Uran MSV"
];

export const MUPL_SOURCES = [
  "HPCL-MR", "BPCL-MR"
];

export const RECEIPT_LOCATIONS = [
  "Chakan", "Patalganga", "Shikrapur", "Rasayani"
];

export const HPCL_RECEIPTS = [
  "Chakan", "Patalganga"
];

export const BPCL_RECEIPTS = [
  "Shikrapur", "Rasayani"
];

export const MUPL_RECEIPTS = [
  "URAN"
];

// Mock AOP targets (Annual Operating Plan)
export const AOP_TARGETS: Record<string, number> = {
  "Chakan": 360000,      // MT per Year
  "Patalganga": 340000,
  "Shikrapur": 350000,
  "Rasayani": 330000
};
