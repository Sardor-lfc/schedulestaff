package com.shiftify.optimizer.domain;

import java.time.LocalDate;

// a time already booked from an existing shift, so we don't stack a slot on it.
public class BusyInterval {

    private static final int MINUTES_PER_DAY = 1440;

    private String date;
    private int startMin;
    private int endMin;

    // same as ShiftSlot, parse the date once not on every score calc
    private long epochDay;

    public BusyInterval() {
    }

    public BusyInterval(String date, int startMin, int endMin) {
        setDate(date);
        this.startMin = startMin;
        this.endMin = endMin;
    }

    public boolean clashesWith(String slotDate, int slotStart, int slotEnd) {
        return date.equals(slotDate) && slotStart < endMin && slotEnd > startMin;
    }

    public long startAbsMin() {
        return epochDay * MINUTES_PER_DAY + startMin;
    }

    public long endAbsMin() {
        return epochDay * MINUTES_PER_DAY + endMin;
    }

    public boolean crossesMidnight() {
        return endMin <= startMin;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
        this.epochDay = date == null ? 0L : LocalDate.parse(date).toEpochDay();
    }

    public int getStartMin() {
        return startMin;
    }

    public void setStartMin(int startMin) {
        this.startMin = startMin;
    }

    public int getEndMin() {
        return endMin;
    }

    public void setEndMin(int endMin) {
        this.endMin = endMin;
    }
}
