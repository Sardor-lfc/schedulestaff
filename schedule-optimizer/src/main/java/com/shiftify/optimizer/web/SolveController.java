package com.shiftify.optimizer.web;

import ai.timefold.solver.core.api.solver.SolverManager;

import com.shiftify.optimizer.domain.Avail;
import com.shiftify.optimizer.domain.BusyInterval;
import com.shiftify.optimizer.domain.DateRange;
import com.shiftify.optimizer.domain.Employee;
import com.shiftify.optimizer.domain.Roster;
import com.shiftify.optimizer.domain.ShiftSlot;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
public class SolveController {

    private final SolverManager<Roster, String> solverManager;

    public SolveController(SolverManager<Roster, String> solverManager) {
        this.solverManager = solverManager;
    }

    // build the problem, solve, report who got each slot. runs until the time
    // limit, then returns the best plan found.
    @PostMapping("/solve")
    public ResponseEntity<SolveResponse> solve(@Valid @RequestBody SolveRequest request) throws Exception {
        Roster problem = toRoster(request);

        String jobId = UUID.randomUUID().toString();
        Roster solved = solverManager.solve(jobId, problem).getFinalBestSolution();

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
        return ResponseEntity.ok(new SolveResponse(score, assignments, unassigned));
    }

    private Roster toRoster(SolveRequest request) {
        List<Employee> employees = new ArrayList<>();
        for (SolveRequest.Employee dto : request.employees()) {
            Employee emp = new Employee();
            emp.setId(dto.id());
            emp.setName(dto.name());
            emp.setEmail(dto.email());
            emp.setCompany(dto.company());
            emp.setPosition(dto.position());
            emp.setWorkType(dto.workType());
            emp.setWeeklyCapMinutes(dto.weeklyCapMinutes());
            emp.setAssumeAvailableIfUnset(dto.assumeAvailableIfUnset());
            emp.setAvailability(mapAvailability(dto.availability()));
            emp.setLeave(mapLeave(dto.leave()));
            emp.setBusy(mapBusy(dto.busy()));
            emp.setMinutesByWeek(dto.minutesByWeek() == null ? new HashMap<>() : dto.minutesByWeek());
            employees.add(emp);
        }

        List<ShiftSlot> slots = new ArrayList<>();
        for (SolveRequest.Slot dto : request.slots()) {
            ShiftSlot slot = new ShiftSlot();
            slot.setId(dto.id());
            slot.setDate(dto.date());
            slot.setWeekStart(dto.weekStart());
            slot.setDayOfWeek(dto.dayOfWeek());
            slot.setStartMin(dto.startMin());
            slot.setEndMin(dto.endMin());
            slot.setPosition(dto.position());
            slots.add(slot);
        }

        return new Roster(slots, employees);
    }

    private List<Avail> mapAvailability(List<SolveRequest.Avail> rows) {
        List<Avail> out = new ArrayList<>();
        if (rows == null) {
            return out;
        }
        for (SolveRequest.Avail r : rows) {
            out.add(new Avail(r.dayOfWeek(), r.startMin(), r.endMin()));
        }
        return out;
    }

    private List<DateRange> mapLeave(List<SolveRequest.Range> rows) {
        List<DateRange> out = new ArrayList<>();
        if (rows == null) {
            return out;
        }
        for (SolveRequest.Range r : rows) {
            out.add(new DateRange(r.start(), r.end()));
        }
        return out;
    }

    private List<BusyInterval> mapBusy(List<SolveRequest.Busy> rows) {
        List<BusyInterval> out = new ArrayList<>();
        if (rows == null) {
            return out;
        }
        for (SolveRequest.Busy r : rows) {
            out.add(new BusyInterval(r.date(), r.startMin(), r.endMin()));
        }
        return out;
    }
}
