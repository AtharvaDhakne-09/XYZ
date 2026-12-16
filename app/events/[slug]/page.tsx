import { notFound } from "next/navigation";
import { getEventById } from "@/lib/store/members";
import EventDetailClient from "./EventDetailClient";
import "../event-detail.css";

// Render on every request so admin edits show up immediately for visitors
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const event = getEventById(slug);
  if (!event) {
    return {
      title: "Event Not Found | ATOM Robotics Club",
    };
  }
  return {
    title: `${event.title} | ATOM Robotics Club`,
    description: event.description.slice(0, 160),
  };
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const event = getEventById(slug);

  if (!event) {
    notFound();
  }

  return <EventDetailClient event={event} />;
}
