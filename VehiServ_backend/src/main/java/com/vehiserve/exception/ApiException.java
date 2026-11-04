package com.vehiserve.exception;

public class ApiException extends RuntimeException {
    private final int status;
    public ApiException(String msg, int status) { super(msg); this.status = status; }
    public int getStatus() { return status; }

    public static ApiException notFound(String msg) { return new ApiException(msg, 404); }
    public static ApiException badRequest(String msg) { return new ApiException(msg, 400); }
    public static ApiException forbidden(String msg) { return new ApiException(msg, 403); }
    public static ApiException conflict(String msg) { return new ApiException(msg, 409); }
}
