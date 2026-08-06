package com.shiftify.optimizer.web;

import com.shiftify.optimizer.domain.Roster;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.HashSet;
import java.util.Map;

// the live side. /solve answers once and hangs up, these keep a solver running.
@RestController
@RequestMapping("/replan")
public class ReplanController {

    private final ReplanService replanService;
    private final RosterMapper mapper;

    public ReplanController(ReplanService replanService, RosterMapper mapper) {
        this.replanService = replanService;
        this.mapper = mapper;
    }

    // kicks the solver off and returns. nothing is solved yet.
    @PostMapping
    public ResponseEntity<Map<String, String>> start(@Valid @RequestBody ReplanRequest request) {
        Roster problem = mapper.toRoster(request.roster());
        mapper.seatPinnedSlots(problem);

        replanService.start(request.planId(), problem, request.maxSeconds());

        return ResponseEntity.accepted().body(Map.of(
                "planId", request.planId(),
                "status", replanService.status(request.planId())));
    }

    // best plan right now. 204 while warming up so node retries instead of giving up.
    @GetMapping("/{planId}")
    public ResponseEntity<ReplanResponse> current(@PathVariable String planId) {
        String status = replanService.status(planId);
        if ("UNKNOWN".equals(status)) {
            return ResponseEntity.notFound().build();
        }
        ReplanResponse best = replanService.current(planId);
        if (best == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(best);
    }

    // every improvement lands here. "best" while working, "done" at the end.
    @GetMapping(value = "/{planId}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> stream(@PathVariable String planId) {
        SseEmitter emitter = replanService.stream(planId);
        if (emitter == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(emitter);
    }

    // somebody dropped out mid-solve. the running job takes it.
    @PostMapping("/{planId}/call-out")
    public ResponseEntity<Map<String, Object>> callOut(@PathVariable String planId,
                                                       @Valid @RequestBody CallOutRequest request) {
        boolean accepted = replanService.callOut(planId, new HashSet<>(request.slotIds()));
        if (!accepted) {
            // never heard of it, or it stopped. node should start a fresh replan.
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "error", "plan is not solving",
                    "status", replanService.status(planId)));
        }
        return ResponseEntity.accepted().body(Map.of(
                "planId", planId,
                "released", request.slotIds().size()));
    }

    // manager picked an option, stop burning cpu
    @DeleteMapping("/{planId}")
    public ResponseEntity<Void> stop(@PathVariable String planId) {
        return replanService.stop(planId)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }
}
