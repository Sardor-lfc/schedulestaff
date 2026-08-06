package com.shiftify.optimizer.web;

import ai.timefold.solver.core.api.solver.SolverConfigOverride;
import ai.timefold.solver.core.api.solver.SolverManager;
import ai.timefold.solver.core.api.solver.SolverStatus;
import ai.timefold.solver.core.config.solver.termination.TerminationConfig;

import com.shiftify.optimizer.domain.Roster;
import com.shiftify.optimizer.domain.ShiftSlot;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

// keeps a solver alive per manager instead of the one-shot /solve. the manager
// is watching, more people call out while we work, and it gets beter the longer
// it runs. so we hand out whatever it has right now.
@Service
public class ReplanService {

    private static final Logger log = LoggerFactory.getLogger(ReplanService.class);

    private final SolverManager<Roster, String> solverManager;
    private final RosterMapper mapper;

    private final int defaultMaxSeconds;
    private final int unimprovedSeconds;
    private final Duration streamTimeout;
    private final Duration keepFinished;
    private final int maxLivePlans;

    private final Map<String, LivePlan> plans = new ConcurrentHashMap<>();

    public ReplanService(SolverManager<Roster, String> solverManager,
                         RosterMapper mapper,
                         @Value("${optimizer.replan.max-seconds:30}") int defaultMaxSeconds,
                         @Value("${optimizer.replan.unimproved-seconds:8}") int unimprovedSeconds,
                         @Value("${optimizer.replan.stream-timeout-seconds:120}") int streamTimeoutSeconds,
                         @Value("${optimizer.replan.keep-finished-minutes:10}") int keepFinishedMinutes,
                         @Value("${optimizer.replan.max-live-plans:20}") int maxLivePlans) {
        this.solverManager = solverManager;
        this.mapper = mapper;
        this.defaultMaxSeconds = defaultMaxSeconds;
        this.unimprovedSeconds = unimprovedSeconds;
        this.streamTimeout = Duration.ofSeconds(streamTimeoutSeconds);
        this.keepFinished = Duration.ofMinutes(keepFinishedMinutes);
        this.maxLivePlans = maxLivePlans;
    }

    // one live plan per planId. calling again kills the old one.
    public void start(String planId, Roster problem, Integer maxSeconds) {
        stop(planId);

        if (plans.size() >= maxLivePlans) {
            throw new IllegalStateException("too many plans running, try again in a minute");
        }

        // listener can fire before run() returns, so map it first
        LivePlan plan = new LivePlan();
        plans.put(planId, plan);

        int limit = maxSeconds == null ? defaultMaxSeconds : maxSeconds;
        TerminationConfig termination = new TerminationConfig()
                .withSpentLimit(Duration.ofSeconds(limit))
                .withUnimprovedSpentLimit(Duration.ofSeconds(unimprovedSeconds));

        // same as solveAndListen, builder just lets us override the time limit.
        // the 5s in application.yml is for /solve and is too short to watch.
        solverManager.solveBuilder()
                .withProblemId(planId)
                .withProblem(problem)
                .withConfigOverride(new SolverConfigOverride<Roster>().withTerminationConfig(termination))
                .withBestSolutionConsumer(best -> onBest(planId, best))
                .withFinalBestSolutionConsumer(best -> onFinished(planId, best))
                .withExceptionHandler((id, error) -> onFailed(planId, error))
                .run();

        log.info("[replan] started {} with {} slots, limit {}s", planId, problem.getSlots().size(), limit);
    }

    // somebody called out mid-solve. don't restart, push the change in.
    public boolean callOut(String planId, Set<String> slotIds) {
        LivePlan plan = plans.get(planId);
        if (plan == null || solverManager.getSolverStatus(planId) == SolverStatus.NOT_SOLVING) {
            return false;
        }

        solverManager.addProblemChange(planId, (workingRoster, director) -> {
            for (ShiftSlot slot : workingRoster.getSlots()) {
                if (!slotIds.contains(slot.getId())) continue;
                // solver's own objects so no lookUpWorkingObject. unpin first,
                // a pinned slot can't be reassigned and this one has to be.
                if (slot.isPinned()) {
                    director.changeProblemProperty(slot, s -> s.setPinned(false));
                }
                // they don't hold it now, so moving it off them isn't disruption
                director.changeProblemProperty(slot, s -> {
                    s.setOriginalEmployeeId(null);
                    s.setNotified(false);
                });
                director.changeVariable(slot, "employee", s -> s.setEmployee(null));
            }
        });

        log.info("[replan] {} called out {} slot(s)", planId, slotIds.size());
        return true;
    }

    public ReplanResponse current(String planId) {
        LivePlan plan = plans.get(planId);
        if (plan == null || plan.best == null) return null;
        return toResponse(planId, plan.best);
    }

    // manager watches it improve instead of staring at a spinner
    public SseEmitter stream(String planId) {
        LivePlan plan = plans.get(planId);
        if (plan == null) return null;

        SseEmitter emitter = new SseEmitter(streamTimeout.toMillis());
        emitter.onCompletion(() -> plan.listeners.remove(emitter));
        emitter.onTimeout(() -> plan.listeners.remove(emitter));
        emitter.onError(error -> plan.listeners.remove(emitter));
        plan.listeners.add(emitter);

        // send what we have, else a late subscriber stares at nothing
        if (plan.best != null) {
            plan.send(emitter, "best", toResponse(planId, plan.best));
        }
        if (plan.finishedAt != null) {
            plan.send(emitter, "done", toResponse(planId, plan.best));
            emitter.complete();
        }
        return emitter;
    }

    public String status(String planId) {
        if (!plans.containsKey(planId)) return "UNKNOWN";
        return solverManager.getSolverStatus(planId).name();
    }

    public boolean stop(String planId) {
        LivePlan plan = plans.remove(planId);
        if (plan == null) return false;
        solverManager.terminateEarly(planId);
        plan.closeAll();
        return true;
    }

    private void onBest(String planId, Roster best) {
        LivePlan plan = plans.get(planId);
        if (plan == null) return;
        plan.best = best;
        plan.broadcast("best", toResponse(planId, best));
    }

    private void onFinished(String planId, Roster best) {
        LivePlan plan = plans.get(planId);
        if (plan == null) return;
        plan.best = best;
        plan.finishedAt = Instant.now();
        plan.broadcast("done", toResponse(planId, best));
        plan.closeAll();
        log.info("[replan] finished {} score {}", planId, best.getScore());
    }

    private void onFailed(String planId, Throwable error) {
        log.error("[replan] {} failed: {}", planId, error.getMessage());
        LivePlan plan = plans.get(planId);
        if (plan == null) return;
        plan.finishedAt = Instant.now();
        plan.failAll(error);
    }

    private ReplanResponse toResponse(String planId, Roster roster) {
        SolveResponse base = mapper.toResponse(roster);
        return new ReplanResponse(
                planId,
                status(planId),
                base.score(),
                base.assignments(),
                base.unassignedSlotIds(),
                mapper.changesOf(roster));
    }

    // finished plans hang around a bit so node can still read them.
    @Scheduled(fixedDelayString = "${optimizer.replan.sweep-ms:60000}")
    void sweepFinished() {
        Instant cutoff = Instant.now().minus(keepFinished);
        List<String> stale = plans.entrySet().stream()
                .filter(e -> e.getValue().finishedAt != null && e.getValue().finishedAt.isBefore(cutoff))
                .map(Map.Entry::getKey)
                .toList();
        stale.forEach(plans::remove);
        if (!stale.isEmpty()) {
            log.debug("[replan] swept {} finished plan(s)", stale.size());
        }
    }

    private static final class LivePlan {
        // written by the solver thread, read by request threads
        volatile Roster best;
        volatile Instant finishedAt;
        final Collection<SseEmitter> listeners = new CopyOnWriteArrayList<>();

        void broadcast(String event, ReplanResponse payload) {
            for (SseEmitter emitter : listeners) {
                send(emitter, event, payload);
            }
        }

        // browser walked away = broken pipe. drop it, not worth loggng each time.
        void send(SseEmitter emitter, String event, ReplanResponse payload) {
            try {
                emitter.send(SseEmitter.event().name(event).data(payload));
            } catch (Exception ex) {
                listeners.remove(emitter);
            }
        }

        void closeAll() {
            listeners.forEach(SseEmitter::complete);
            listeners.clear();
        }

        void failAll(Throwable error) {
            listeners.forEach(emitter -> emitter.completeWithError(error));
            listeners.clear();
        }
    }
}
