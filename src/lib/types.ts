export type DeathRecord = {
  id: string;
  deceasedName: string;
  address: string;
  dateOfDeath: string;
  gender: 'Male' | 'Female' | 'Other';
  age: number;
  causeOfDeath: string;
  placeOfDeath: 'Home' | 'Hospital' | 'Other';
  informantName: string;
  informantAddress: string;
  divisionId: string;
  officerId: string;
  officerName: string;
  submissionDate: string;
  status: 'Submitted' | 'Reviewed' | 'Printed';
  files: {
    deathConfirmation: string;
    idCopy?: string;
    other?: string;
  };
};

export type Division = {
  id: string;
  name: string;
};

export type Officer = {
  id: string;
  name: string;
  divisionId: string;
};
