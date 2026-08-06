package com.shiftify.optimizer.web;

import com.shiftify.optimizer.domain.Avail;
import com.shiftify.optimizer.domain.BusyInterval;
import com.shiftify.optimizer.domain.DateRange;
import com.shiftify.optimizer.domain.Employee;
import com.shiftify.optimizer.domain.Roster;
import com.shiftify.optimizer.domain.ShiftSlot;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// json in, planning objects out. /solve and /replan share it so they can't drift.
@Component
public class RosterMapper {

    // what payRules.js defaults to if nobody changed it
    private static final double DEFAULT_OVERTIME_MULTIPLIER = 1.5;

    public Roster toRoster(SolveRequest request) {
        List<Employee> employees = new ArrayList<>();
        for (SolveRequest.Employee dto : request.employees()) {
            employees.add(toEmployee(dto));
        }

        List<ShiftSlot> slots = new ArrayList<>();
        for (SolveRequest.Slot dto : request.slots()) {
            slots.add(toSlot(dto));
        }

        return new Roster(slots, employees);
    }

    private Employee toEmployee(SolveRequest.Employee dto) {
        Employee emp = new Employee();
        emp.setId(dto.id());
        emp.setName(dto.name());
        emp.setEmail(dto.email());
        emp.setCompany(dto.company());
        emp.setPosition(dto.position());
        emp.setWorkType(dto.workType());
        emp.setWeeklyCapMinutes(dto.weeklyCapMinutes());
        emp.setAssumeAvailableIfUnset(dto.assumeAvailableIfUnset());

        emp.setHourlyRate(dto.hourlyRate() == null ? 0 : dto.hourlyRate());
        emp.setWeeklyOvertimeAfterMinutes(dto.weeklyOvertimeAfterMinutes());
        emp.setOvertimeMultiplier(dto.overtimeMultiplier() == null
                ? DEFAULT_OVERTIME_MULTIPLIER
                : dto.overtimeMultiplier());
        emp.setMinRestMinutes(dto.minRestMinutes() == null ? 0 : dto.minRestMinutes());

        emp.setAvailability(mapAvailability(dto.availability()));
        emp.setLeave(mapLeave(dto.leave()));
        emp.setBusy(mapBusy(dto.busy()));
        emp.setMinutesByWeek(dto.minutesByWeek() == null ? new HashMap<>() : dto.minutesByWeek());
        return emp;
    }

    private ShiftSlot toSlot(SolveRequest.Slot dto) {
        ShiftSlot slot = new ShiftSlot();
        slot.setId(dto.id());
        slot.setDate(dto.date());
        slot.setWeekStart(dto.weekStart());
        slot.setDayOfWeek(dto.dayOfWeek());
        slot.setStartMin(dto.startMin());
        slot.setEndMin(dto.endMin());
        slot.setPosition(dto.position());
        slot.setPinned(dto.pinned());
        slot.setOriginalEmployeeId(dto.originalEmployeeId());
        slot.setNotified(dto.notified());
        return slot;
    }

    // a pinned slot needs the person actually on it, else pinning just freezes an
    // empty slot. node sends them as originalEmployeeId.
    public void seatPinnedSlots(Roster roster) {
        Map<String, Employee> byId = new HashMap<>();
        for (Employee emp : roster.getEmployees()) {
            byId.put(emp.getId(), emp);
        }
        for (ShiftSlot slot : roster.getSlots()) {
            if (!slot.isPinned() || slot.getEmployee() != null) continue;
            Employee emp = byId.get(slot.getOriginalEmployeeId());
            if (emp != null) {
                slot.setEmployee(emp);
            } else {
                // pinned with nobody on it would hide a hole, let the solver fill
                slot.setPinned(false);
            }
        }
    }

    public SolveResponse toResponse(Roster solved) {
        List<SolveResponse.Assignment> assignments = new ArrayList<>();
        List<String> unassigned = new ArrayList<>();

        for (ShiftSlot slot : solved.getSlots()) {
            if (slot.getEmployee() != null) {
                assignments.add(new SolveResponse.Assignment(slot.getId(), slot.getEmployee().getId()));
            } else {
                unassigned.add(slot.getId());
            }
        }

        String score = solved.getScore() == null ? null : solved.getScore().toString();
        return new SolveResponse(score, assignments, unassigned);
    }

    // only what changed hands. "tuesday moved off maria onto sam", not the week.
    public List<ReplanResponse.Change> changesOf(Roster solved) {
        List<ReplanResponse.Change> changes = new ArrayList<>();
        for (ShiftSlot slot : solved.getSlots()) {
            String before = slot.getOriginalEmployeeId();
            String after = slot.getEmployee() == null ? null : slot.getEmployee().getId();
            if (before == null && after == null) continue;
            if (before != null && before.equals(after)) continue;
            changes.add(new ReplanResponse.Change(slot.getId(), before, after, slot.isNotified()));
        }
        return changes;
    }

    private List<Avail> mapAvailability(List<SolveRequest.Avail> rows) {
        List<Avail> out = new ArrayList<>();
        if (rows == null) return out;
        for (SolveRequest.Avail r : rows) {
            out.add(new Avail(r.dayOfWeek(), r.startMin(), r.endMin()));
        }
        return out;
    }

    private List<DateRange> mapLeave(List<SolveRequest.Range> rows) {
        List<DateRange> out = new ArrayList<>();
        if (rows == null) return out;
        for (SolveRequest.Range r : rows) {
            out.add(new DateRange(r.start(), r.end()));
        }
        return out;
    }

    private List<BusyInterval> mapBusy(List<SolveRequest.Busy> rows) {
        List<BusyInterval> out = new ArrayList<>();
        if (rows == null) return out;
        for (SolveRequest.Busy r : rows) {
            out.add(new BusyInterval(r.date(), r.startMin(), r.endMin()));
        }
        return out;
    }
}
