package com.shiftify.optimizer.domain;

import ai.timefold.solver.core.api.domain.solution.PlanningEntityCollectionProperty;
import ai.timefold.solver.core.api.domain.solution.PlanningScore;
import ai.timefold.solver.core.api.domain.solution.PlanningSolution;
import ai.timefold.solver.core.api.domain.solution.ProblemFactCollectionProperty;
import ai.timefold.solver.core.api.domain.valuerange.ValueRangeProvider;
import ai.timefold.solver.core.api.score.buildin.hardsoft.HardSoftScore;

import java.util.List;

// the whole problem: slots to fill, people to fill them, and the score.
@PlanningSolution
public class Roster {

    @PlanningEntityCollectionProperty
    private List<ShiftSlot> slots;

    @ValueRangeProvider
    @ProblemFactCollectionProperty
    private List<Employee> employees;

    @PlanningScore
    private HardSoftScore score;

    public Roster() {
    }

    public Roster(List<ShiftSlot> slots, List<Employee> employees) {
        this.slots = slots;
        this.employees = employees;
    }

    public List<ShiftSlot> getSlots() {
        return slots;
    }

    public void setSlots(List<ShiftSlot> slots) {
        this.slots = slots;
    }

    public List<Employee> getEmployees() {
        return employees;
    }

    public void setEmployees(List<Employee> employees) {
        this.employees = employees;
    }

    public HardSoftScore getScore() {
        return score;
    }

    public void setScore(HardSoftScore score) {
        this.score = score;
    }
}
