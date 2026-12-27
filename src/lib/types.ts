export interface StudentRecord {
  id: string;
  name: string;
  firstName: string;
  group: number | null;
  matricule: string | null;
  email: string | null;
  phone: string | null;
  hasDriveData: boolean;
}

export interface MultiGroupAnomaly {
  name: string;
  groups: string[];
  kind: "deux_groupes" | "groupe_et_sans_groupe";
}

export interface IncompleteGroupAnomaly {
  group: number;
  members: string[];
}

export interface AnomaliesData {
  multiGroup: MultiGroupAnomaly[];
  groupAndNone: MultiGroupAnomaly[];
  incompleteGroups: IncompleteGroupAnomaly[];
  noGroup: string[];
  stats: {
    totalStudents: number;
    totalGroups: number;
    completePairs: number;
    missingPhoneCount: number;
    missingMatriculeCount: number;
  };
}

export interface PublicMember {
  name: string;
  firstName: string;
  matricule: string | null;
  isSelf: boolean;
  hasPhone: boolean;
  email: string | null;
  whatsappToken: string | null;
}

export interface LookupSuccessResponse {
  ok: true;
  mode: "group_only" | "matricule" | "both";
  group: number;
  self: PublicMember | null;
  members: PublicMember[];
  platformUrl: string;
  dataMode: "mock" | "real";
}

export interface LookupErrorResponse {
  ok: false;
  error: string;
  retryAfterSeconds?: number;
}
