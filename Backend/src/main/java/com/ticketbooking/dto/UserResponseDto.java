package com.ticketbooking.dto;

import com.ticketbooking.model.User;

public class UserResponseDto {

    private Long id;
    private String name;
    private String email;
    private User.Role role;
    private Integer numberOfBookings;

    public UserResponseDto(){}

    public UserResponseDto(Long id, String name, String email, User.Role role, Integer numberOfBookings) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.numberOfBookings = numberOfBookings;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public User.Role getRole() {
        return role;
    }

    public void setRole(User.Role role) {
        this.role = role;
    }

    public Integer getNumberOfBookings() {
        return numberOfBookings;
    }

    public void setNumberOfBookings(Integer numberOfBookings) {
        this.numberOfBookings = numberOfBookings;
    }
}
