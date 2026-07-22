package com.shiftify.optimizer.solver;

import ai.timefold.solver.core.api.score.buildin.hardsoft.HardSoftScore;
import ai.timefold.solver.core.api.score.stream.Constraint;
import ai.timefold.solver.core.api.score.stream.ConstraintCollectors;
import ai.timefold.solver.core.api.score.stream.ConstraintFactory;
import ai.timefold.solver.core.api.score.stream.ConstraintProvider;
import ai.timefold.solver.core.api.score.stream.Joiners;

import com.shiftify.optimizer.domain.ShiftSlot;

// the scheduling rules. hard rules can't break, soft rules are preferences.
// forEach skips unassigned slots, so every rule below only sees assigned ones.
public class RosterConstraints implements ConstraintProvider {

    @Override
    public Constraint[] defineConstraints(ConstraintFactory factory) {
        return new Constraint[] {
            employeeNotAvailable(factory),
            employeeOnLeave(factory),
            clashesWithExistingShift(factory),
            doubleBookedInPlan(factory),
            fillTheSlot(factory),
            positionMatch(factory),
            overWeeklyCap(factory)
        };
    }

    // hard: not available for this slot
    Constraint employeeNotAvailable(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> !slot.getEmployee()
                .isAvailableFor(slot.getDayOfWeek(), slot.getStartMin(), slot.getEndMin()))
            .penalize(HardSoftScore.ONE_HARD)
            .asConstraint("employee not available");
    }

    // hard: on approved leave that day
    Constraint employeeOnLeave(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.getEmployee().isOnLeave(slot.getDate()))
            .penalize(HardSoftScore.ONE_HARD)
            .asConstraint("employee on leave");
    }

    // hard: overlaps a shift already on the books
    Constraint clashesWithExistingShift(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.getEmployee()
                .clashesWithExisting(slot.getDate(), slot.getStartMin(), slot.getEndMin()))
            .penalize(HardSoftScore.ONE_HARD)
            .asConstraint("clashes with existing shift");
    }

    // hard: same person on two overlapping slots
    Constraint doubleBookedInPlan(ConstraintFactory factory) {
        return factory.forEachUniquePair(ShiftSlot.class,
                Joiners.equal(ShiftSlot::getEmployee),
                Joiners.equal(ShiftSlot::getDate))
            .filter((a, b) -> a.getStartMin() < b.getEndMin() && a.getEndMin() > b.getStartMin())
            .penalize(HardSoftScore.ONE_HARD)
            .asConstraint("double booked in plan");
    }

    // soft: fill as many slots as we can. big reward so it beats the smaller
    // preferences below.
    Constraint fillTheSlot(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .reward(HardSoftScore.ofSoft(1000))
            .asConstraint("fill the slot");
    }

    // soft: prefer a matching position
    Constraint positionMatch(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(ShiftSlot::positionMatches)
            .reward(HardSoftScore.ofSoft(15))
            .asConstraint("position match");
    }

    // soft: penalize minutes over the weekly cap. existing shifts count too.
    Constraint overWeeklyCap(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.getEmployee().getWeeklyCapMinutes() != null)
            .groupBy(ShiftSlot::getEmployee, ShiftSlot::getWeekStart,
                ConstraintCollectors.sum(ShiftSlot::durationMinutes))
            .filter((emp, week, planned) ->
                emp.existingMinutesInWeek(week) + planned > emp.getWeeklyCapMinutes())
            .penalize(HardSoftScore.ONE_SOFT, (emp, week, planned) ->
                emp.existingMinutesInWeek(week) + planned - emp.getWeeklyCapMinutes())
            .asConstraint("over weekly cap");
    }

    // TODO fairness: spread hours evenly instead of maxing one person to their
    // cap. add a soft penalty on each person's weekly minutes here.
}
