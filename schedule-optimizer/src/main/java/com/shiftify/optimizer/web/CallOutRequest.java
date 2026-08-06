package com.shiftify.optimizer.web;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

// the slots that just fell through. node sends back the ids it started with.
public record CallOutRequest(
        @NotEmpty @Size(max = 200, message = "too many slots") List<String> slotIds) {
}
