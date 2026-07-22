package com.shiftify.optimizer.domain;

import ai.timefold.solver.core.api.domain.entity.PlanningEntity;
import ai.timefold.solver.core.api.domain.lookup.PlanningId;
import ai.timefold.solver.core.api.domain.variable.PlanningVariable;

// a slot to cover. employee is the planning variable: starts null, solver fills
// it. nullable so an impossible slot stays open instead of forcing a bad pick.
@PlanningEntity
public class ShiftSlot {

    @PlanningId
    private String id;
    private String date;        // YYYY-MM-DD
    private String weekStart;   // sunday of this slot's week, from node
    private int dayOfWeek;      // 0-6
    private int startMin;
    private int endMin;
    private String position;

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

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }
}
