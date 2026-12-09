import DemoCheckout from "./demo-checkout";

export const metadata = {
  title: "Pago CoDi (Demo)",
};

export default async function DemoPayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <DemoCheckout token={token} />;
}

