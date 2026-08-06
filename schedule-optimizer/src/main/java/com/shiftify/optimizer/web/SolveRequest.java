package com.shiftify.optimizer.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Map;

// the json node sends, seperate from the domain so planning fields never come
// from outside. the @Size caps sit above any real roster - solve time grows with
// slots x employees, so without a bound one big request eats the heap.
public record SolveRequest(
        @NotEmpty @Size(max = 2000, message = "too many slots") List<@Valid Slot> slots,
        @NotNull @Size(max = 2000, message = "too many employees") List<@Valid Employee> employees) {

    // pinned/originalEmployeeId/notified are replan only, autofill skips them.
    public record Slot(
            @NotBlank String id,
            @NotBlank String date,
            @NotBlank String weekStart,
            int dayOfWeek,
            int startMin,
            int endMin,
            String position,
            boolean pinned,
            String originalEmployeeId,
            boolean notified) {
    }

    // pay fields are boxed so we can tell "not sent" from "zero". null hourlyRate
    // means no rate on file and the cost rule stays out of it.
    public record Employee(
            @NotBlank String id,
            String name,
            String email,
            String company,
            String position,
            String workType,
            Integer weeklyCapMinutes,
            boolean assumeAvailableIfUnset,
            Double hourlyRate,
            Integer weeklyOvertimeAfterMinutes,
            Double overtimeMultiplier,
            Integer minRestMinutes,
            @Size(max = 500) List<Avail> availability,
            @Size(max = 500) List<Range> leave,
            @Size(max = 2000) List<Busy> busy,
            @Size(max = 500) Map<String, Integer> minutesByWeek) {
    }

    public record Avail(int dayOfWeek, int startMin, int endMin) {
    }

    public record Range(String start, String end) {
    }

    public record Busy(String date, int startMin, int endMin) {
    }
}
