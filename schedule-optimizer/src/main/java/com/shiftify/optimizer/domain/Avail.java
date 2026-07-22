package com.shiftify.optimizer.domain;

// one availability window: a weekday and a start/end minute
public class Avail {
    private int dayOfWeek;   // 0-6, sun..sat, same as node
    private int startMin;
    private int endMin;

    public Avail() {
    }

    public Avail(int dayOfWeek, int startMin, int endMin) {
        this.dayOfWeek = dayOfWeek;
        this.startMin = startMin;
        this.endMin = endMin;
    }

    public boolean covers(int slotDayOfWeek, int slotStart, int slotEnd) {
        return dayOfWeek == slotDayOfWeek && startMin <= slotStart && endMin >= slotEnd;
    }

    public int getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(int dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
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
