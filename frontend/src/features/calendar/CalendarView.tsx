import React, { useEffect, useState, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventSourceInput } from '@fullcalendar/core';
import {
  BriefcaseIcon,
  CalendarDaysIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { applicationService } from '../applications/applicationService';
import type { Application } from '../applications/applicationService';
import './calendar.css';

const STATUS_EVENT_STYLES: Record<string, { bg: string; text: string }> = {
  APPLIED:   { bg: 'var(--color-status-applied-bg)',   text: 'var(--color-status-applied-text)' },
  OA:        { bg: 'var(--color-status-oa-bg)',        text: 'var(--color-status-oa-text)' },
  INTERVIEW: { bg: 'var(--color-status-interview-bg)', text: 'var(--color-status-interview-text)' },
  OFFER:     { bg: 'var(--color-status-offer-bg)',     text: 'var(--color-status-offer-text)' },
  REJECTED:  { bg: 'var(--color-status-rejected-bg)',  text: 'var(--color-status-rejected-text)' },
  WITHDRAWN: { bg: 'var(--color-status-withdrawn-bg)', text: 'var(--color-status-withdrawn-text)' },
};

const ROUND_EVENT_STYLES: Record<string, { bg: string; text: string }> = {
  RESUME_SHORTLIST:  { bg: 'var(--color-status-withdrawn-bg)', text: 'var(--color-status-withdrawn-text)' },
  ONLINE_ASSESSMENT: { bg: 'var(--color-status-oa-bg)',        text: 'var(--color-status-oa-text)' },
  APTITUDE_TEST:     { bg: 'var(--color-status-applied-bg)',   text: 'var(--color-status-applied-text)' },
  GROUP_DISCUSSION:  { bg: 'var(--color-round-gd-bg)',         text: 'var(--color-round-gd-text)' },
  TECHNICAL:         { bg: 'var(--color-note-pink)',           text: 'var(--color-ink)' },
  SYSTEM_DESIGN:     { bg: 'var(--color-round-sd-bg)',         text: 'var(--color-round-sd-text)' },
  MANAGERIAL:        { bg: 'var(--color-round-mgr-bg)',        text: 'var(--color-round-mgr-text)' },
  HR:                { bg: 'var(--color-status-offer-bg)',     text: 'var(--color-status-offer-text)' },
  OTHER:             { bg: 'var(--color-status-withdrawn-bg)', text: 'var(--color-status-withdrawn-text)' },
};

const CalendarView: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const pages = await applicationService.getAll({ size: 500 });
        setApplications(pages.content);
      } catch (error) {
        console.error('Failed to load applications for calendar:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  const events = useMemo<EventSourceInput>(() => {
    const mappedEvents: any[] = [];

    applications.forEach((app) => {
      if (app.nextActionDate) {
        const style = STATUS_EVENT_STYLES[app.status] ?? STATUS_EVENT_STYLES.WITHDRAWN;
        mappedEvents.push({
          id: `app-${app.id}`,
          title: `Deadline: ${app.companyName}`,
          date: app.nextActionDate,
          allDay: true,
          backgroundColor: style.bg,
          textColor: style.text,
          extendedProps: {
            type: 'deadline',
            company: app.companyName,
            role: app.role,
            status: app.status,
          },
        });
      }

      if (app.rounds && app.rounds.length > 0) {
        app.rounds.forEach((round) => {
          if (round.scheduledAt) {
            const startDate = new Date(round.scheduledAt);
            const endDate = new Date(startDate.getTime() + (round.durationMinutes || 60) * 60000);
            const style = ROUND_EVENT_STYLES[round.type] ?? ROUND_EVENT_STYLES.OTHER;

            mappedEvents.push({
              id: `round-${round.roundId}`,
              title: `${app.companyName} - ${round.type.replace('_', ' ')}`,
              start: startDate.toISOString(),
              end: endDate.toISOString(),
              allDay: false,
              backgroundColor: style.bg,
              textColor: style.text,
              extendedProps: {
                type: 'interview',
                company: app.companyName,
                roundType: round.type,
                interviewer: round.interviewer,
                platform: round.platform,
              },
            });
          }
        });
      }
    });

    return mappedEvents;
  }, [applications]);

  const renderEventContent = (eventInfo: any) => {
    const { extendedProps } = eventInfo.event;

    if (extendedProps.type === 'deadline') {
      return (
        <div
          className="flex items-center gap-1 overflow-hidden px-1 py-0.5 text-[10px] sm:text-xs"
          title={`${extendedProps.company} - ${extendedProps.role} (${extendedProps.status})`}
        >
          <BriefcaseIcon className="w-3 h-3 shrink-0" />
          <span className="font-semibold truncate">{extendedProps.company}</span>
        </div>
      );
    }

    if (extendedProps.type === 'interview') {
      return (
        <div
          className="flex flex-col gap-0.5 p-1 overflow-hidden text-[10px] sm:text-xs leading-tight"
          title={`${extendedProps.company} - ${extendedProps.roundType}\nPlatform: ${extendedProps.platform || 'N/A'}\nInterviewer: ${extendedProps.interviewer || 'N/A'}`}
        >
          <div className="flex items-center gap-1 font-semibold truncate">
            <CalendarDaysIcon className="w-3 h-3 shrink-0" />
            <span className="truncate">{extendedProps.company}</span>
          </div>
          <div className="flex items-center gap-1 opacity-90 truncate">
            <ClockIcon className="w-3 h-3 shrink-0" />
            <span className="truncate">{eventInfo.timeText}</span>
          </div>
        </div>
      );
    }

    return <>{eventInfo.event.title}</>;
  };

  return (
    <div className="flex flex-col h-full min-h-[75vh] space-y-5">
      {/* Header */}
      <div>
        <span className="font-hand text-xl text-primary leading-none">dates & rounds</span>
        <h1 className="text-xl sm:text-2xl font-bold text-ink">Calendar</h1>
        <p className="text-sm text-ink-muted mt-0.5">
          Track upcoming application deadlines and scheduled interviews.
        </p>
      </div>

      {/* Straight, readable calendar surface */}
      <div className="flex-1 surface-card p-3 sm:p-6 overflow-x-auto">
        {loading ? (
          <div className="w-full h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <div className="min-w-[320px] h-full">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay',
              }}
              events={events}
              eventContent={renderEventContent}
              height="auto"
              dayMaxEvents={3}
              eventDisplay="block"
              nowIndicator={true}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarView;
