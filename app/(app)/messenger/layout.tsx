import { MessengerHeartbeat } from "@/components/messenger/messenger-heartbeat";

export default function MessengerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <MessengerHeartbeat />
      {children}
    </>
  );
}
