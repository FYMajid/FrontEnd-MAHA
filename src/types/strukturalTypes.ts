export type UserStatus = "Aktif" | "Nonaktif" | "Menunggu";
export type AccountType = "ADMIN" | "Advance" | "Basic";

export interface StructuralUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: UserStatus;
  accountType: AccountType;
  roleId?: string;
}

export interface StructuralRole {
  id: string;
  name: string;
  memberCount: number;
  permissions: string[];
}

export interface StructuralPosition {
  id: string;
  name: string;
  members: string[];
}

export interface StructuralGroup {
  id: string;
  name: string;
  memberCount: number;
  memberIds: string[];
}

export interface StructuralApprover {
  id: string;
  userId: string;
  userName: string;
  roleName: string;
}