package com.shiftify.optimizer.domain;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// someone the solver can place. a fact, so it never changes during solving.
public class Employee {
    private String id;
    private String name;
    private String email;
    private String company;
    private String position;
    private String workType;

    // null = no cap (contract), hours never count against them
    private Integer weeklyCapMinutes;

    // no availability rows: treat as open all week or unavailable. mirrors node.
    private boolean assumeAvailableIfUnset;

    private List<Avail> availability = new ArrayList<>();
    private List<DateRange> leave = new ArrayList<>();
    private List<BusyInterval> busy = new ArrayList<>();

    // minutes already booked, keyed by week start. seeds the weekly cap total.
    private Map<String, Integer> minutesByWeek = new HashMap<>();

    public Employee() {
    }

    public boolean isAvailableFor(int slotDayOfWeek, int slotStart, int slotEnd) {
        if (availability.isEmpty()) {
            return assumeAvailableIfUnset;
        }
        return availability.stream().anyMatch(a -> a.covers(slotDayOfWeek, slotStart, slotEnd));
    }

    public boolean isOnLeave(String date) {
        return leave.stream().anyMatch(r -> r.contains(date));
    }

    public boolean clashesWithExisting(String date, int start, int end) {
        return busy.stream().anyMatch(b -> b.clashesWith(date, start, end));
    }

    public int existingMinutesInWeek(String weekStart) {
        return minutesByWeek.getOrDefault(weekStart, 0);
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getCompany() {
        return company;
    }

    public void setCompany(String company) {
        this.company = company;
    }

    public String getPosition() {
        return position;
    }

    public void setPosition(String position) {
        this.position = position;
    }

    public String getWorkType() {
        return workType;
    }

    public void setWorkType(String workType) {
        this.workType = workType;
    }

    public Integer getWeeklyCapMinutes() {
        return weeklyCapMinutes;
    }

    public void setWeeklyCapMinutes(Integer weeklyCapMinutes) {
        this.weeklyCapMinutes = weeklyCapMinutes;
    }

    public boolean isAssumeAvailableIfUnset() {
        return assumeAvailableIfUnset;
    }

    public void setAssumeAvailableIfUnset(boolean assumeAvailableIfUnset) {
        this.assumeAvailableIfUnset = assumeAvailableIfUnset;
    }

    public List<Avail> getAvailability() {
        return availability;
    }

    public void setAvailability(List<Avail> availability) {
        this.availability = availability;
    }

    public List<DateRange> getLeave() {
        return leave;
    }

    public void setLeave(List<DateRange> leave) {
        this.leave = leave;
    }

    public List<BusyInterval> getBusy() {
        return busy;
    }

    public void setBusy(List<BusyInterval> busy) {
        this.busy = busy;
    }

    public Map<String, Integer> getMinutesByWeek() {
        return minutesByWeek;
    }

    public void setMinutesByWeek(Map<String, Integer> minutesByWeek) {
        this.minutesByWeek = minutesByWeek;
    }
}
