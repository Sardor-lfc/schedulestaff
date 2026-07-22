package com.shiftify.optimizer.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.Map;

// the json node sends. separate from the domain so planning fields (the assigned
// employee) never come from outside.
public record SolveRequest(
        @NotEmpty List<@Valid Slot> slots,
        @NotNull List<@Valid Employee> employees) {

    public record Slot(
            @NotBlank String id,
            @NotBlank String date,
            @NotBlank String weekStart,
            int dayOfWeek,
            int startMin,
            int endMin,
            String position) {
    }

    public record Employee(
            @NotBlank String id,
            String name,
            String email,
            String company,
            String position,
            String workType,
            Integer weeklyCapMinutes,
            boolean assumeAvailableIfUnset,
            List<Avail> availability,
            List<Range> leave,
            List<Busy> busy,
            Map<String, Integer> minutesByWeek) {
    }

    public record Avail(int dayOfWeek, int startMin, int endMin) {
    }

    public record Range(String start, String end) {
    }

    public record Busy(String date, int startMin, int endMin) {
    }
}
