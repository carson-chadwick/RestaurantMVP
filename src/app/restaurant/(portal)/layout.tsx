import { requireRestaurantOwner } from "@/features/auth/guards";

export default async function RestaurantPortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireRestaurantOwner();
  return children;
}
