package com.shiftify.optimizer.web;

import ai.timefold.solver.core.api.solver.SolverManager;

import com.shiftify.optimizer.domain.Roster;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

// one-shot autofill. solve until the time limit in application.yml and report.
// for anything the manager watches live use /replan instead.
@RestController
public class SolveController {

    private final SolverManager<Roster, String> solverManager;
    private final RosterMapper mapper;

    public SolveController(SolverManager<Roster, String> solverManager, RosterMapper mapper) {
        this.solverManager = solverManager;
        this.mapper = mapper;
    }

    @PostMapping("/solve")
    public ResponseEntity<SolveResponse> solve(@Valid @RequestBody SolveRequest request) throws Exception {
        Roster problem = mapper.toRoster(request);
        // autofill sends nothing pinned, but a pinned slot still needs someone on it
        mapper.seatPinnedSlots(problem);

        String jobId = UUID.randomUUID().toString();
        Roster solved = solverManager.solve(jobId, problem).getFinalBestSolution();

        return ResponseEntity.ok(mapper.toResponse(solved));
    }
}
