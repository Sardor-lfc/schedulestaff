package com.shiftify.optimizer.web;

import java.util.List;

// what we send back: who got each slot, and the slots nobody could take.
public record SolveResponse(
        String score,
        List<Assignment> assignments,
        List<String> unassignedSlotIds) {

    public record Assignment(String slotId, String employeeId) {
    }
}
