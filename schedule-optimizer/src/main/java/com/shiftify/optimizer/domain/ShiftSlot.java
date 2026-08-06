package com.shiftify.optimizer.domain;

import ai.timefold.solver.core.api.domain.entity.PlanningEntity;
import ai.timefold.solver.core.api.domain.entity.PlanningPin;
import ai.timefold.solver.core.api.domain.lookup.PlanningId;
import ai.timefold.solver.core.api.domain.variable.PlanningVariable;

import java.time.LocalDate;

// a slot to cover. employee is the planning variable, nullable so an impossible
// slot stays open instead of forcing a bad pick.
@PlanningEntity
public class ShiftSlot {

    private static final int MINUTES_PER_DAY = 1440;

    @PlanningId
    private String id;
    private String date;        // YYYY-MM-DD
    private String weekStart;   // sunday of this slot's week, from node
    private int dayOfWeek;      // 0-6
    private int startMin;
    private int endMin;
    private String position;

    // parsed once in setDate, the solver runs the rest rule millions of times
    private long epochDay;

    // already published, leave it alone. timefold still counts a pinned entity
    // in every rule, it just never moves it. that's what keeps a replan small.
    @PlanningPin
    private boolean pinned;

    // who had this slot before. null on a new slot, and null on the one we're
    // replanning since that person called out.
    private String originalEmployeeId;

    // did we already text them. moving somebody who's planned their day is dear.
    private boolean notified;

    @PlanningVariable(allowsUnassigned = true)
    private Employee employee;

    public ShiftSlot() {
    }

    public int durationMinutes() {
        return Math.max(0, endMin - startMin);
    }

    public boolean positionMatches() {
        if (employee == null || position == null || position.isBlank()
                || employee.getPosition() == null || employee.getPosition().isBlank()) {
            return false;
        }
        return position.equalsIgnoreCase(employee.getPosition());
    }

    // minutes since epoch, so two days compare without date maths in the rule
    public long startAbsMin() {
        return epochDay * MINUTES_PER_DAY + startMin;
    }

    public long endAbsMin() {
        return epochDay * MINUTES_PER_DAY + endMin;
    }

    // endMin <= startMin means it runs past midnight. laborCost and hoursGuard
    // don't handle those either, so we skip them in the rest rule.
    public boolean crossesMidnight() {
        return endMin <= startMin;
    }

    // did the solver take this off the person who had it
    public boolean movedOffOriginal() {
        return originalEmployeeId != null
                && employee != null
                && !originalEmployeeId.equals(employee.getId());
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
        this.epochDay = date == null ? 0L : LocalDate.parse(date).toEpochDay();
    }

    public String getWeekStart() {
        return weekStart;
    }

    public void setWeekStart(String weekStart) {
        this.weekStart = weekStart;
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

    public String getPosition() {
        return position;
    }

    public void setPosition(String position) {
        this.position = position;
    }

    public boolean isPinned() {
        return pinned;
    }

    public void setPinned(boolean pinned) {
        this.pinned = pinned;
    }

    public String getOriginalEmployeeId() {
        return originalEmployeeId;
    }

    public void setOriginalEmployeeId(String originalEmployeeId) {
        this.originalEmployeeId = originalEmployeeId;
    }

    public boolean isNotified() {
        return notified;
    }

    public void setNotified(boolean notified) {
        this.notified = notified;
    }

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }
}
