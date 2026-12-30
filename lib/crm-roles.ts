export type CrmRole = "retailer" | "wholesaler" | "distributor" | "farm_owner" | "admin";

export type CrmSessionPayload = {
  sub: string;
  role: CrmRole;
  businessName: string;
  ownerName: string;
  email: string;
  mobile: string;
  city: string;
  location: string;
  vehicleNumber?: string | null;
  exp: number;
};

export function getRoleDashboardPath(role: CrmRole): string {
  switch (role) {
    case "farm_owner":
      return "/farm";
    case "distributor":
      return "/distributor";
    case "wholesaler":
      return "/wholesaler";
    case "retailer":
      return "/retailer";
    case "admin":
      return "/admin/marketplace";
  }
}

export const ROLE_META: Record<
  CrmRole,
  { label: string; shortLabel: string; loginPath: string; dashboardPath: string; tagline: string }
> = {
  farm_owner: {
    label: "Farm Owner",
    shortLabel: "Farm",
    loginPath: "/login/farm",
    dashboardPath: "/farm",
    tagline: "Publish daily live chicken inventory in 1 click and track vehicle pickups.",
  },
  distributor: {
    label: "Distributor",
    shortLabel: "Distributor",
    loginPath: "/login/distributor",
    dashboardPath: "/distributor",
    tagline: "Browse farm stock by location, claim vehicle loads, and deliver to retailers.",
  },
  wholesaler: {
    label: "Wholesaler",
    shortLabel: "Wholesaler",
    loginPath: "/login/wholesaler",
    dashboardPath: "/wholesaler",
    tagline: "Update bulk requirements, source from farms, and fulfill retailer demand.",
  },
  retailer: {
    label: "Retailer",
    shortLabel: "Retailer",
    loginPath: "/login/retailer",
    dashboardPath: "/retailer",
    tagline: "Post daily live chicken requirements in 1 click and track deliveries.",
  },
  admin: {
    label: "Admin",
    shortLabel: "Admin",
    loginPath: "/admin/login",
    dashboardPath: "/admin/marketplace",
    tagline: "Control the entire live chicken marketplace ecosystem from one tower.",
  },
};
