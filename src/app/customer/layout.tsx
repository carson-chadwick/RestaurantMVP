import { DarkHeader } from "@/components/dark-header";
import { requireCustomer } from "@/features/auth/guards";
import { CustomerNavigation } from "@/features/customers/navigation";
import { loadCustomerContributionCount } from "@/features/reviews/data";

export default async function CustomerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireCustomer();
  const contributionResult = await loadCustomerContributionCount().then(
    (value) => ({ status: "fulfilled" as const, value }),
    () => ({ status: "rejected" as const }),
  );
  const points =
    contributionResult.status === "fulfilled"
      ? contributionResult.value * 10
      : null;

  return (
    <>
      <DarkHeader>
        <CustomerNavigation points={points} />
      </DarkHeader>
      {children}
    </>
  );
}
