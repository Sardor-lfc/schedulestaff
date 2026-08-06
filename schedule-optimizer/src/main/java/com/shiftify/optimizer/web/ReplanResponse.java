package com.shiftify.optimizer.web;

import java.util.List;

// best plan so far. the solver keeps going, so asking again a second later can
// come back beter. status is timefold's, NOT_SOLVING means finished not failed.
public record ReplanResponse(
        String planId,
        String status,
        String score,
        List<SolveResponse.Assignment> assignments,
        List<String> unassignedSlotIds,
        List<Change> changes) {

    // one slot that changed hands. from/to are ids, either can be null.
    public record Change(String slotId, String fromEmployeeId, String toEmployeeId, boolean wasNotified) {
    }
}
