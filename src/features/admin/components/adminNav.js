import {
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  MessageSquareQuote,
  PackagePlus,
  PackageSearch,
  ShieldCheck,
  UserRoundPlus,
  UsersRound
} from "lucide-react";

export const ADMIN_NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        description: "A live snapshot of products, clients, warranties and support.",
        icon: LayoutDashboard
      }
    ]
  },
  {
    label: "Catalogue",
    items: [
      {
        id: "productList",
        label: "Products",
        description: "Search, edit and maintain the product catalogue.",
        icon: PackageSearch
      },
      {
        id: "productForm",
        label: "Add product",
        description: "Create a new product listing with images and specifications.",
        icon: PackagePlus
      }
    ]
  },
  {
    label: "People",
    items: [
      {
        id: "users",
        label: "Clients & users",
        description: "Manage client accounts, profiles and access.",
        icon: UsersRound
      },
      {
        id: "client",
        label: "Register client",
        description: "Create a client profile and issue portal credentials.",
        icon: UserRoundPlus
      }
    ]
  },
  {
    label: "Operations",
    items: [
      {
        id: "warranty",
        label: "Warranties",
        description: "Register and track warranty coverage for client equipment.",
        icon: ShieldCheck
      },
      {
        id: "support",
        label: "Support tickets",
        description: "Review client requests and keep ticket status up to date.",
        icon: LifeBuoy
      }
    ]
  },
  {
    label: "Engagement",
    items: [
      {
        id: "feedback",
        label: "Feedback",
        description: "Client ratings and comments submitted from the portal.",
        icon: MessageSquareQuote
      },
      {
        id: "enquiries",
        label: "Enquiries",
        description: "Website enquiries captured by the public quote forms.",
        icon: Inbox
      }
    ]
  }
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

export const getAdminPanelMeta = (panel) =>
  ADMIN_NAV_ITEMS.find((item) => item.id === panel) || ADMIN_NAV_ITEMS[0];
