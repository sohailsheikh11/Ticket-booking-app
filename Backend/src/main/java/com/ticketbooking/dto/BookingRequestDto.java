package com.ticketbooking.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.awt.print.Book;
import java.util.List;


public class BookingRequestDto {

    @NotNull(message = "Event ID is required")
    private Long eventId;

    @NotNull(message = "Number of seats is required")
    @Min(value = 1, message = "At least 1 seat must be booked")
    private List<Long> numberOfSeats;

    public BookingRequestDto (){};

    public @NotNull(message = "Event ID is required") Long getEventId() {
        return eventId;
    }

    public void setEventId(@NotNull(message = "Event ID is required") Long eventId) {
        this.eventId = eventId;
    }

    public @NotNull(message = "Number of seats is required") @Min(value = 1, message = "At least 1 seat must be booked") List<Long> getNumberOfSeats() {
        return numberOfSeats;
    }

    public void setNumberOfSeats(@NotNull(message = "Number of seats is required") @Min(value = 1, message = "At least 1 seat must be booked") List<Long> numberOfSeats) {
        this.numberOfSeats = numberOfSeats;
    }
}
