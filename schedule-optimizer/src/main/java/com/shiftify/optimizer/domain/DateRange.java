package com.shiftify.optimizer.domain;

// a date span for leave. string compare works since YYYY-MM-DD sorts by date.
public class DateRange {
    private String start;
    private String end;

    public DateRange() {
    }

    public DateRange(String start, String end) {
        this.start = start;
        this.end = end;
    }

    public boolean contains(String date) {
        return start != null && end != null && date.compareTo(start) >= 0 && date.compareTo(end) <= 0;
    }

    public String getStart() {
        return start;
    }

    public void setStart(String start) {
        this.start = start;
    }

    public String getEnd() {
        return end;
    }

    public void setEnd(String end) {
        this.end = end;
    }
}
