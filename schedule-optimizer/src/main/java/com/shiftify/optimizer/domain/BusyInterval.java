package com.shiftify.optimizer.domain;

// a time already booked from an existing shift, so we don't stack a slot on it.
public class BusyInterval {
    private String date;
    private int startMin;
    private int endMin;

    public BusyInterval() {
    }

    public BusyInterval(String date, int startMin, int endMin) {
        this.date = date;
        this.startMin = startMin;
        this.endMin = endMin;
    }

    public boolean clashesWith(String slotDate, int slotStart, int slotEnd) {
        return date.equals(slotDate) && slotStart < endMin && slotEnd > startMin;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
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
