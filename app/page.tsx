import HomeClient from "./HomeClient";
import { getMembers, getBlogs, getEvents } from "@/lib/store/members";

// Render on every request so admin edits show up immediately for visitors
export const dynamic = "force-dynamic";

export default function Home() {
  const members = getMembers();
  const blogs = getBlogs();
  const events = getEvents();

  return <HomeClient members={members} blogs={blogs} events={events} />;
}
