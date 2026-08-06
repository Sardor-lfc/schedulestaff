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

    // 0 means node had no rate on file, cost rule stays quiet
    private double hourlyRate;

    // copied from api/config/payRules.js so both sides agree on overtime.
    // null threshold = no weekly overtime.
    private Integer weeklyOvertimeAfterMinutes;
    private double overtimeMultiplier = 1.5;

    // shortest gap between two shifts. 0 turns it off.
    private int minRestMinutes;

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

    // a booked shift sitting too close. in-plan pairs are the constraint's job.
    public boolean restTooShortAgainstExisting(long slotStartAbs, long slotEndAbs) {
        if (minRestMinutes <= 0) return false;
        for (BusyInterval b : busy) {
            if (b.crossesMidnight()) continue;
            long gap = Rest.gapMinutes(b.startAbsMin(), b.endAbsMin(), slotStartAbs, slotEndAbs);
            if (Rest.tooShort(gap, minRestMinutes)) {
                return true;
            }
        }
        return false;
    }

    // extra money the premium costs, in cents. straight time isn't in it, we pay
    // that whoever works the shift.
    public long overtimePremiumCents(int totalMinutes) {
        if (weeklyOvertimeAfterMinutes == null || hourlyRate <= 0 || overtimeMultiplier <= 1) {
            return 0;
        }
        int over = totalMinutes - weeklyOvertimeAfterMinutes;
        if (over <= 0) return 0;
        return Math.round((over / 60.0) * hourlyRate * (overtimeMultiplier - 1) * 100);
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

    public void setHourlyRate(double hourlyRate) {
        this.hourlyRate = hourlyRate;
    }

    public Integer getWeeklyOvertimeAfterMinutes() {
        return weeklyOvertimeAfterMinutes;
    }

    public void setWeeklyOvertimeAfterMinutes(Integer weeklyOvertimeAfterMinutes) {
        this.weeklyOvertimeAfterMinutes = weeklyOvertimeAfterMinutes;
    }

    public void setOvertimeMultiplier(double overtimeMultiplier) {
        this.overtimeMultiplier = overtimeMultiplier;
    }

    public int getMinRestMinutes() {
        return minRestMinutes;
    }

    public void setMinRestMinutes(int minRestMinutes) {
        this.minRestMinutes = minRestMinutes;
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
