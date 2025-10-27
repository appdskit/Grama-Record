
export type DeathRecord = {
  id: string;
  beneficiaryName: string;
  address: string;
  dateOfDeath: string;
  divisionId: string;
  officerId: string;
  officerName: string;
  submissionDate: string;
  status: 'Submitted' | 'Reviewed' | 'Printed';
  hhNumber: string;
  nic: string;
  phase: string;
  selectedCategory: "Severely Poor" | "Poor" | "Vulnerable" | "Transient";
  deathCertificateNumber?: string;
  hasSuccessor: boolean;
  successorName?: string;
  successorAddress?: string;
  successorNic?: string;
  successorRelationship?: string;
  successorContact?: string;
  remarks?: string;
};

export type Division = {
  id: string;
  name: string;
};

export type Officer = {
  id: string; // This will be the Firebase Auth UID
  name: string;
  email: string;
  mobile: string;
  mainDivisionId: string; // e.g. 'Kalmunai', 'Natpatimunai', 'Maruthamunai'
  gnDivisionId: string;   // The specific GN division ID
  actingGnDivisionId?: string | null; // Optional acting division
};

export type MainDivision = {
  id: string;
  name: string;
  gnDivisions: { id: string; name: string }[];
}

    