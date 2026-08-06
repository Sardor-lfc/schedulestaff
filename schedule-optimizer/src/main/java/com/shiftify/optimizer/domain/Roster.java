package com.shiftify.optimizer.domain;

import ai.timefold.solver.core.api.domain.solution.PlanningEntityCollectionProperty;
import ai.timefold.solver.core.api.domain.solution.PlanningScore;
import ai.timefold.solver.core.api.domain.solution.PlanningSolution;
import ai.timefold.solver.core.api.domain.solution.ProblemFactCollectionProperty;
import ai.timefold.solver.core.api.domain.valuerange.ValueRangeProvider;
import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;

import java.util.List;

// the whole problem: slots, people, score.
// hard can't break, medium is covering the slot, soft is preference.
// used to be hard/soft with fill worth 1000 soft, which broke once the cost rule
// started adding real dollars to the same level.
@PlanningSolution
public class Roster {

    @PlanningEntityCollectionProperty
    private List<ShiftSlot> slots;

    @ValueRangeProvider
    @ProblemFactCollectionProperty
    private List<Employee> employees;

    @PlanningScore
    private HardMediumSoftScore score;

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

    public HardMediumSoftScore getScore() {
        return score;
    }

    public void setScore(HardMediumSoftScore score) {
        this.score = score;
    }
}
