package com.shiftify.optimizer.solver;

import ai.timefold.solver.core.api.score.buildin.hardmediumsoft.HardMediumSoftScore;
import ai.timefold.solver.core.api.score.stream.Constraint;
import ai.timefold.solver.core.api.score.stream.ConstraintCollectors;
import ai.timefold.solver.core.api.score.stream.ConstraintFactory;
import ai.timefold.solver.core.api.score.stream.ConstraintProvider;
import ai.timefold.solver.core.api.score.stream.Joiners;

import com.shiftify.optimizer.domain.Employee;
import com.shiftify.optimizer.domain.Rest;
import com.shiftify.optimizer.domain.ShiftSlot;

import java.math.BigDecimal;

// the scheduling rules. hard can't break, medium is coverage, soft is preference.
// forEach skips unassigned slots. pinned ones are still in the stream and still
// count everywhere, we just can't move them. soft weights are all in cents.
public class RosterConstraints implements ConstraintProvider {

    // right position is worth about $5 to us
    private static final int POSITION_MATCH_REWARD = 500;

    // over the work-type cap. 20c a minute, about $12 an hour of nagging.
    private static final int OVER_CAP_PER_MINUTE = 20;

    // unfairness() is a stddev in minutes. 10c per minute of spread.
    private static final int UNFAIRNESS_PER_MINUTE = 10;

    // moving somebody we already told isn't free, even for a nicer schedule.
    private static final int DISRUPTION_PENALTY = 2000;

    @Override
    public Constraint[] defineConstraints(ConstraintFactory factory) {
        return new Constraint[] {
            // hard
            employeeNotAvailable(factory),
            employeeOnLeave(factory),
            clashesWithExistingShift(factory),
            doubleBookedInPlan(factory),
            notEnoughRestBetweenPlannedShifts(factory),
            notEnoughRestBeforeExistingShift(factory),
            // medium
            fillTheSlot(factory),
            // soft
            positionMatch(factory),
            overWeeklyCap(factory),
            overtimeCost(factory),
            unevenHours(factory),
            movedSomeoneWeAlreadyTold(factory)
        };
    }

    // hard: not available for this slot
    Constraint employeeNotAvailable(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> !slot.getEmployee()
                .isAvailableFor(slot.getDayOfWeek(), slot.getStartMin(), slot.getEndMin()))
            .penalize(HardMediumSoftScore.ONE_HARD)
            .asConstraint("employee not available");
    }

    // hard: on approved leave that day
    Constraint employeeOnLeave(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.getEmployee().isOnLeave(slot.getDate()))
            .penalize(HardMediumSoftScore.ONE_HARD)
            .asConstraint("employee on leave");
    }

    // hard: overlaps a shift already on the books
    Constraint clashesWithExistingShift(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.getEmployee()
                .clashesWithExisting(slot.getDate(), slot.getStartMin(), slot.getEndMin()))
            .penalize(HardMediumSoftScore.ONE_HARD)
            .asConstraint("clashes with existing shift");
    }

    // hard: same person on two overlapping slots
    Constraint doubleBookedInPlan(ConstraintFactory factory) {
        return factory.forEachUniquePair(ShiftSlot.class,
                Joiners.equal(ShiftSlot::getEmployee),
                Joiners.equal(ShiftSlot::getDate))
            .filter((a, b) -> a.getStartMin() < b.getEndMin() && a.getEndMin() > b.getStartMin())
            .penalize(HardMediumSoftScore.ONE_HARD)
            .asConstraint("double booked in plan");
    }

    // hard: two slots too close together. no date joiner on purpose, the gap we
    // care about is usually across two days.
    Constraint notEnoughRestBetweenPlannedShifts(ConstraintFactory factory) {
        return factory.forEachUniquePair(ShiftSlot.class,
                Joiners.equal(ShiftSlot::getEmployee))
            .filter((a, b) -> !a.crossesMidnight() && !b.crossesMidnight())
            .filter((a, b) -> Rest.tooShort(
                Rest.gapMinutes(a.startAbsMin(), a.endAbsMin(), b.startAbsMin(), b.endAbsMin()),
                a.getEmployee().getMinRestMinutes()))
            .penalize(HardMediumSoftScore.ONE_HARD)
            .asConstraint("not enough rest between planned shifts");
    }

    // hard: same against a booked shift. the clash rule only catches a real
    // overlap, this catches finishng at midnight and starting again at five.
    Constraint notEnoughRestBeforeExistingShift(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> !slot.crossesMidnight())
            .filter(slot -> slot.getEmployee()
                .restTooShortAgainstExisting(slot.startAbsMin(), slot.endAbsMin()))
            .penalize(HardMediumSoftScore.ONE_HARD)
            .asConstraint("not enough rest before existing shift");
    }

    // medium: cover the slot. own level so money can't outbid it.
    Constraint fillTheSlot(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .reward(HardMediumSoftScore.ONE_MEDIUM)
            .asConstraint("fill the slot");
    }

    // soft: prefer a matching position
    Constraint positionMatch(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(ShiftSlot::positionMatches)
            .reward(HardMediumSoftScore.ofSoft(POSITION_MATCH_REWARD))
            .asConstraint("position match");
    }

    // soft: minutes over the work-type cap, existing shifts included. that's
    // policy (full time 40, part time 20), overtimeCost does the money.
    Constraint overWeeklyCap(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.getEmployee().getWeeklyCapMinutes() != null)
            .groupBy(ShiftSlot::getEmployee, ShiftSlot::getWeekStart,
                ConstraintCollectors.sum(ShiftSlot::durationMinutes))
            .filter((emp, week, planned) ->
                emp.existingMinutesInWeek(week) + planned > emp.getWeeklyCapMinutes())
            .penalize(HardMediumSoftScore.ofSoft(OVER_CAP_PER_MINUTE), (emp, week, planned) ->
                emp.existingMinutesInWeek(week) + planned - emp.getWeeklyCapMinutes())
            .asConstraint("over weekly cap");
    }

    // soft: what the premium costs in cents. straight time is left out, we pay
    // that whoever works it so it tells the solver nothing.
    Constraint overtimeCost(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.getEmployee().getWeeklyOvertimeAfterMinutes() != null)
            .groupBy(ShiftSlot::getEmployee, ShiftSlot::getWeekStart,
                ConstraintCollectors.sum(ShiftSlot::durationMinutes))
            .penalize(HardMediumSoftScore.ONE_SOFT, (emp, week, planned) -> {
                long cents = emp.overtimePremiumCents(emp.existingMinutesInWeek(week) + planned);
                return (int) Math.min(cents, Integer.MAX_VALUE);
            })
            .asConstraint("overtime cost");
    }

    // soft: spread the hours. loadBalance is built in, unfairness() is a stddev.
    //
    // the join pairs every employe with every slot on purpose. loadBalance only
    // sees people already in the stream, so one person holding the whole week had
    // nobody to compare to and scored zero - it rewarded the thing it should stop.
    // caught that in RosterSolverTest. third arg seeds hours already booked.
    Constraint unevenHours(ConstraintFactory factory) {
        return factory.forEach(Employee.class)
            .join(ShiftSlot.class)
            .groupBy((emp, slot) -> slot.getWeekStart(), ConstraintCollectors.loadBalance(
                (emp, slot) -> emp,
                (emp, slot) -> slot.getEmployee() == emp ? slot.durationMinutes() : 0L,
                (emp, slot) -> emp.existingMinutesInWeek(slot.getWeekStart())))
            .penalize(HardMediumSoftScore.ONE_SOFT, (week, balance) ->
                balance.unfairness()
                    .multiply(BigDecimal.valueOf(UNFAIRNESS_PER_MINUTE))
                    .intValue())
            .asConstraint("uneven hours");
    }

    // soft: we texted them and now we're taking it off them. a plan that moves
    // four people at 6am is worse than one that moves nobody.
    Constraint movedSomeoneWeAlreadyTold(ConstraintFactory factory) {
        return factory.forEach(ShiftSlot.class)
            .filter(slot -> slot.isNotified() && slot.movedOffOriginal())
            .penalize(HardMediumSoftScore.ofSoft(DISRUPTION_PENALTY))
            .asConstraint("moved someone we already told");
    }
}
